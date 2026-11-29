// Uploaded images and videos: stored in DATA_DIR/uploads, listed in the media table,
// served by src/routes/uploads.$file.ts at /uploads/<file>.
import { randomBytes } from "node:crypto";
import { createWriteStream } from "node:fs";
import { open, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { getDb, uploadsDir } from "./db.ts";

import type { MediaItem, MediaKind } from "@/ecfs/admin/media-types";

export type { MediaItem, MediaKind };

export const MB = 1024 * 1024;
export const mediaTypes: Record<string, { mime: string; kind: MediaKind; maxBytes: number }> = {
  jpg: { mime: "image/jpeg", kind: "image", maxBytes: 8 * MB },
  jpeg: { mime: "image/jpeg", kind: "image", maxBytes: 8 * MB },
  png: { mime: "image/png", kind: "image", maxBytes: 8 * MB },
  webp: { mime: "image/webp", kind: "image", maxBytes: 8 * MB },
  mp4: { mime: "video/mp4", kind: "video", maxBytes: 150 * MB },
  webm: { mime: "video/webm", kind: "video", maxBytes: 150 * MB },
};

export const mediaUrl = (file: string) => `/uploads/${file}`;

/** Stored file names: 16 hex chars plus a known extension. Anything else is rejected. */
export const safeFileName = /^[0-9a-f]{16}\.(jpg|jpeg|png|webp|mp4|webm)$/;

export function extensionOf(name: string) {
  return name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
}

/** Checks the first bytes so a renamed file of another type is refused. */
export function matchesSignature(ext: string, head: Buffer) {
  const ascii = (start: number, end: number) => head.subarray(start, end).toString("latin1");
  switch (ext) {
    case "jpg":
    case "jpeg":
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case "png":
      return ascii(1, 4) === "PNG";
    case "webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "mp4":
      return ascii(4, 8) === "ftyp";
    case "webm":
      return head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3;
    default:
      return false;
  }
}

export class UploadError extends Error {}

/** Streams the request body to disk (never fully in memory), enforcing type and size limits. */
export async function saveUpload(originalName: string, body: WebReadableStream<Uint8Array> | null) {
  const ext = extensionOf(originalName);
  const type = mediaTypes[ext];
  if (!type) throw new UploadError("Use a JPG, PNG or WebP image, or an MP4 or WebM video.");
  if (!body) throw new UploadError("The file was empty.");
  const file = `${randomBytes(8).toString("hex")}.${ext}`;
  const path = join(uploadsDir(), file);
  let size = 0;
  const limit = new Transform({
    transform(chunk: Buffer, _encoding, callback) {
      size += chunk.length;
      if (size > type.maxBytes) {
        callback(new UploadError(`That file is too large. The limit is ${type.maxBytes / MB} MB.`));
      } else callback(null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(body), limit, createWriteStream(path, { flags: "wx" }));
    if (size === 0) throw new UploadError("The file was empty.");
    const handle = await open(path, "r");
    const head = Buffer.alloc(16);
    await handle.read(head, 0, 16, 0);
    await handle.close();
    if (!matchesSignature(ext, head)) {
      throw new UploadError(`That file isn't a valid .${ext} file.`);
    }
  } catch (error) {
    await rm(path, { force: true });
    throw error;
  }
  const cleanName = originalName.replace(/[^\w.\- ()]/g, "_").slice(0, 120);
  const result = getDb()
    .prepare(
      "INSERT INTO media (file, original_name, kind, mime, size, alt) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(file, cleanName, type.kind, type.mime, size, "");
  return getMedia(Number(result.lastInsertRowid))!;
}

type MediaRow = Omit<MediaItem, "url">;
const withUrl = (row: MediaRow): MediaItem => ({ ...row, url: mediaUrl(row.file) });

export function getMedia(id: number) {
  const row = getDb().prepare("SELECT * FROM media WHERE id = ?").get(id) as MediaRow | undefined;
  return row ? withUrl(row) : null;
}

export function listMedia(kind?: MediaKind): MediaItem[] {
  const rows = (
    kind
      ? getDb().prepare("SELECT * FROM media WHERE kind = ? ORDER BY id DESC").all(kind)
      : getDb().prepare("SELECT * FROM media ORDER BY id DESC").all()
  ) as MediaRow[];
  return rows.map(withUrl);
}

export function setMediaAlt(id: number, alt: string) {
  getDb().prepare("UPDATE media SET alt = ? WHERE id = ?").run(alt, id);
}

/** Content documents that reference this upload (so it isn't deleted while in use). */
export function mediaUsage(file: string) {
  return (
    getDb()
      .prepare("SELECT key FROM content WHERE instr(data, ?) > 0 ORDER BY key")
      .all(mediaUrl(file)) as { key: string }[]
  ).map((r) => r.key);
}

export async function deleteMedia(id: number) {
  const item = getMedia(id);
  if (!item) return;
  const usedBy = mediaUsage(item.file);
  if (usedBy.length) {
    const { findContentDoc } = await import("@/ecfs/content-registry");
    const names = usedBy.map((key) =>
      key.startsWith("blog:")
        ? `blog post /blog/${key.slice(5)}`
        : `“${findContentDoc(key.slice(4))?.label ?? key.slice(4)}”`,
    );
    throw new UploadError(
      `This file is still used in ${names.join(", ")}. Replace it there first.`,
    );
  }
  getDb().prepare("DELETE FROM media WHERE id = ?").run(id);
  await rm(join(uploadsDir(), item.file), { force: true });
}

export async function uploadStat(file: string) {
  if (!safeFileName.test(file)) return null;
  const path = join(uploadsDir(), file);
  try {
    const info = await stat(path);
    return info.isFile() ? { path, size: info.size, mtime: info.mtime } : null;
  } catch {
    return null;
  }
}
