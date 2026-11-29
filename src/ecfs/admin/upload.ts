import type { MediaItem } from "./media-types";

export const acceptFor = {
  image: "image/jpeg,image/png,image/webp",
  video: "video/mp4,video/webm",
  any: "image/jpeg,image/png,image/webp,video/mp4,video/webm",
} as const;

/** Uploads one file with progress (0–1). Resolves with the saved media item. */
export function uploadFile(file: File, onProgress?: (fraction: number) => void) {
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
