// Uploaded images and videos, listed in the media table. Two storage modes:
// - Hosted ("blob", when BLOB_READ_WRITE_TOKEN is set): the browser uploads straight to Vercel
//   Blob (Vercel functions accept at most 4.5 MB per request, far below video sizes), then
//   registerBlobUpload() checks the stored file and records it.
// - Local ("disk"): files are streamed to DATA_DIR/uploads and served by
//   src/routes/uploads.$file.ts at /uploads/<file>.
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

export type StorageMode = "blob" | "disk";

export function storageMode(): StorageMode {
  if (process.env["BLOB_READ_WRITE_TOKEN"]?.trim()) return "blob";
  if (process.env["VERCEL"]) {
    throw new UploadError("Uploads aren't set up yet: connect a Vercel Blob store to the project.");
  }
  return "disk";
}

export const mediaUrl = (file: string) => `/uploads/${file}`;

/** Stored file names: 16 hex chars plus a known extension. Anything else is rejected. */
export const safeFileName = /^[0-9a-f]{16}\.(jpg|jpeg|png|webp|mp4|webm)$/;
/** Blob pathnames chosen by the browser: the same names, under uploads/. */
export const blobPathname = /^uploads\/[0-9a-f]{16}\.(jpg|jpeg|png|webp|mp4|webm)$/;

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

const unsupported = "Use a JPG, PNG or WebP image, or an MP4 or WebM video.";
const tooLarge = (maxBytes: number) => `That file is too large. The limit is ${maxBytes / MB} MB.`;
const cleanName = (name: string) => name.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "file";

async function insertMedia(row: {
  file: string;
  url: string | null;
  name: string;
  kind: MediaKind;
  mime: string;
  size: number;
}) {
  const result = await (
    await getDb()
  ).run(
    "INSERT INTO media (file, url, original_name, kind, mime, size, alt) VALUES (?, ?, ?, ?, ?, ?, ?)",
    row.file,
    row.url,
    cleanName(row.name),
    row.kind,
    row.mime,
    row.size,
    "",
  );
  return (await getMedia(result.lastInsertRowid))!;
}

// ---------------------------------------------------------------- local disk

/** Streams the request body to disk (never fully in memory), enforcing type and size limits. */
export async function saveUpload(originalName: string, body: WebReadableStream<Uint8Array> | null) {
  const ext = extensionOf(originalName);
  const type = mediaTypes[ext];
  if (!type) throw new UploadError(unsupported);
  if (!body) throw new UploadError("The file was empty.");
  const file = `${randomBytes(8).toString("hex")}.${ext}`;
  const path = join(uploadsDir(), file);
  let size = 0;
  const limit = new Transform({
    transform(chunk: Buffer, _encoding, callback) {
      size += chunk.length;
      if (size > type.maxBytes) callback(new UploadError(tooLarge(type.maxBytes)));
      else callback(null, chunk);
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
  return insertMedia({ file, url: null, name: originalName, ...type, size });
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

// ---------------------------------------------------------------- Vercel Blob

/** Upload limits for one browser-to-Blob upload (checked before Blob issues a token). */
export function blobUploadRules(pathname: string) {
  const type = mediaTypes[extensionOf(pathname)];
  if (!blobPathname.test(pathname) || !type) throw new UploadError(unsupported);
  return {
    allowedContentTypes: [type.mime],
    maximumSizeInBytes: type.maxBytes,
    addRandomSuffix: false,
    allowOverwrite: false,
    // Names are random and never reused, so browsers and the CDN can keep them.
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  };
}

const isBlobUrl = (url: URL) =>
  url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");

/** Checks a file the browser just uploaded to Blob, then adds it to the library. */
export async function registerBlobUpload(urlText: string, originalName: string) {
  let url: URL;
  try {
    url = new URL(urlText);
  } catch {
    throw new UploadError("The upload didn't finish. Please try again.");
  }
  if (!isBlobUrl(url)) throw new UploadError("The upload didn't finish. Please try again.");
  const { del, head } = await import("@vercel/blob");
  const info = await head(url.href);
  const ext = extensionOf(info.pathname);
  const type = mediaTypes[ext];
  const reject = async (message: string) => {
    await del(url.href).catch(() => undefined);
    throw new UploadError(message);
  };
  if (!blobPathname.test(info.pathname) || !type) return reject(unsupported);
  if (info.size === 0) return reject("The file was empty.");
  if (info.size > type.maxBytes) return reject(tooLarge(type.maxBytes));
  const response = await fetch(url.href, { headers: { Range: "bytes=0-15" } });
  const headBytes = Buffer.from(await response.arrayBuffer()).subarray(0, 16);
  if (!matchesSignature(ext, headBytes)) return reject(`That file isn't a valid .${ext} file.`);
  const existing = await (
    await getDb()
  ).get<{ id: number }>("SELECT id FROM media WHERE file = ?", info.pathname);
  if (existing) return (await getMedia(existing.id))!;
  return insertMedia({
    file: info.pathname,
    url: url.href,
    name: originalName,
    ...type,
    size: info.size,
  });
}

// ---------------------------------------------------------------- library

type MediaRow = Omit<MediaItem, "url"> & { url: string | null };
const withUrl = (row: MediaRow): MediaItem => ({ ...row, url: row.url || mediaUrl(row.file) });

export async function getMedia(id: number) {
  const row = await (await getDb()).get<MediaRow>("SELECT * FROM media WHERE id = ?", id);
  return row ? withUrl(row) : null;
}

export async function listMedia(kind?: MediaKind): Promise<MediaItem[]> {
  const db = await getDb();
  const rows = kind
    ? await db.all<MediaRow>("SELECT * FROM media WHERE kind = ? ORDER BY id DESC", kind)
    : await db.all<MediaRow>("SELECT * FROM media ORDER BY id DESC");
  return rows.map(withUrl);
}

export async function setMediaAlt(id: number, alt: string) {
  await (await getDb()).run("UPDATE media SET alt = ? WHERE id = ?", alt, id);
}

/** Content documents that reference this upload (so it isn't deleted while in use). */
export async function mediaUsage(url: string) {
  const rows = await (
    await getDb()
  ).all<{ key: string }>("SELECT key FROM content WHERE instr(data, ?) > 0 ORDER BY key", url);
  return rows.map((r) => r.key);
}

export async function deleteMedia(id: number) {
  const item = await getMedia(id);
  if (!item) return;
  const usedBy = await mediaUsage(item.url);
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
  await (await getDb()).run("DELETE FROM media WHERE id = ?", id);
  if (item.url.startsWith("https://")) {
    const { del } = await import("@vercel/blob");
    await del(item.url).catch((error) => console.error("Could not delete the stored file", error));
  } else {
    await rm(join(uploadsDir(), item.file), { force: true });
  }
}
