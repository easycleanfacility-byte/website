import { createFileRoute } from "@tanstack/react-router";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

/**
 * Admin file upload: PUT the raw file body with ?name=<original file name>.
 * The body is streamed to disk, so large videos never sit in memory.
 */
export const Route = createFileRoute("/api/admin/upload")({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        // Same-origin only: browsers send Origin on PUT, and the custom header forces a CORS preflight.
        const origin = request.headers.get("origin");
        if (
          request.headers.get("x-ecfs-upload") !== "1" ||
          (origin && origin !== new URL(request.url).origin)
        ) {
          return json({ error: "Upload refused." }, 403);
        }
        const { currentAdmin } = await import("@/server/session");
        if (!(await currentAdmin())) return json({ error: "Please log in again." }, 401);
        const name = new URL(request.url).searchParams.get("name") ?? "";
        const { saveUpload, storageMode, UploadError } = await import("@/server/media");
        try {
          // Hosted uploads go straight to Vercel Blob (api/admin/blob-upload), never here.
          if (storageMode() !== "disk") return json({ error: "Upload refused." }, 400);
          const item = await saveUpload(name, request.body as never);
          return json({ item });
        } catch (error) {
          if (error instanceof UploadError) return json({ error: error.message }, 400);
          console.error("Upload failed", error);
          return json({ error: "The upload failed. Please try again." }, 500);
        }
      },
    },
  },
});
