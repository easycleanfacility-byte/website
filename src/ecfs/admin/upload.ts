import type { MediaItem } from "./media-types";

export const acceptFor = {
  image: "image/jpeg,image/png,image/webp",
  video: "video/mp4,video/webm",
  any: "image/jpeg,image/png,image/webp,video/mp4,video/webm",
} as const;

let mode: Promise<"blob" | "disk"> | null = null;

/** Where uploads go: straight to Vercel Blob when hosted, or to this server when local. */
function uploadMode() {
  mode ??= import("./media.functions")
    .then(({ uploadModeFn }) => uploadModeFn())
    .then((result) => {
      if (!result.mode) throw new Error(result.error ?? "Uploads aren't available.");
      return result.mode;
    })
    .catch((error: unknown) => {
      mode = null;
      throw error;
    });
  return mode;
}

/** Uploads one file with progress (0–1). Resolves with the saved media item. */
export async function uploadFile(file: File, onProgress?: (fraction: number) => void) {
  return (await uploadMode()) === "blob"
    ? uploadToBlob(file, onProgress)
    : uploadToServer(file, onProgress);
}

const MULTIPART_BYTES = 20 * 1024 * 1024;

/** Same limits as the server (src/server/media.ts), checked first for a clear message. */
const limitsMb: Record<string, number> = { jpg: 8, jpeg: 8, png: 8, webp: 8, mp4: 150, webm: 150 };

async function uploadToBlob(file: File, onProgress?: (fraction: number) => void) {
  const ext = file.name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
  const limit = limitsMb[ext];
  if (!limit) throw new Error("Use a JPG, PNG or WebP image, or an MP4 or WebM video.");
  if (file.size === 0) throw new Error("The file was empty.");
  if (file.size > limit * 1024 * 1024) {
    throw new Error(`That file is too large. The limit is ${limit} MB.`);
  }
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  const [{ upload }, { registerUploadFn }] = await Promise.all([
    import("@vercel/blob/client"),
    import("./media.functions"),
  ]);
  let blob: { url: string };
  try {
    blob = await upload(`uploads/${id}.${ext}`, file, {
      access: "public",
      handleUploadUrl: "/api/admin/blob-upload",
      multipart: file.size > MULTIPART_BYTES,
      onUploadProgress: ({ percentage }) => onProgress?.(percentage / 100),
    });
  } catch (error) {
    console.error("Upload failed", error);
    throw new Error("Upload failed. Check your connection, or log in again, and try again.");
  }
  const result = await registerUploadFn({ data: { url: blob.url, name: file.name } });
  if (!result.ok) throw new Error(result.error);
  return result.item;
}

function uploadToServer(file: File, onProgress?: (fraction: number) => void) {
  return new Promise<MediaItem>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/admin/upload?name=${encodeURIComponent(file.name)}`);
    xhr.setRequestHeader("x-ecfs-upload", "1");
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onload = () => {
      let body: { item?: MediaItem; error?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* handled below */
      }
      if (xhr.status === 200 && body.item) resolve(body.item);
      else reject(new Error(body.error ?? `Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection."));
    xhr.send(file);
  });
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
