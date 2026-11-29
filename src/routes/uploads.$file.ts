import { createFileRoute } from "@tanstack/react-router";

/** Serves admin-uploaded images and videos from DATA_DIR/uploads, with range support for video. */
export const Route = createFileRoute("/uploads/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { uploadStat, mediaTypes, extensionOf } = await import("@/server/media");
        const info = await uploadStat(params.file);
        const type = mediaTypes[extensionOf(params.file)];
        if (!info || !type) return new Response("Not found", { status: 404 });
        const { createReadStream } = await import("node:fs");
        const { Readable } = await import("node:stream");
        const headers = new Headers({
          "Content-Type": type.mime,
          "Accept-Ranges": "bytes",
          // File names are random and never reused, so they can be cached for a long time.
          "Cache-Control": "public, max-age=31536000, immutable",
          "Last-Modified": info.mtime.toUTCString(),
          "X-Content-Type-Options": "nosniff",
        });
        const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
        if (range && (range[1] || range[2])) {
          let start = range[1] ? Number(range[1]) : info.size - Number(range[2]);
          let end = range[1] && range[2] ? Number(range[2]) : info.size - 1;
          start = Math.max(0, start);
          end = Math.min(end, info.size - 1);
          if (start > end || start >= info.size) {
            return new Response(null, {
              status: 416,
              headers: { "Content-Range": `bytes */${info.size}` },
            });
          }
          headers.set("Content-Range", `bytes ${start}-${end}/${info.size}`);
          headers.set("Content-Length", String(end - start + 1));
          const stream = Readable.toWeb(createReadStream(info.path, { start, end }));
          return new Response(stream as ReadableStream, { status: 206, headers });
        }
        headers.set("Content-Length", String(info.size));
        const stream = Readable.toWeb(createReadStream(info.path));
        return new Response(stream as ReadableStream, { status: 200, headers });
      },
    },
  },
});
