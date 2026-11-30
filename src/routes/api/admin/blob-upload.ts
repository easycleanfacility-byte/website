import { createFileRoute } from "@tanstack/react-router";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

/**
 * Hosted uploads: issues a short-lived Vercel Blob token so the admin's browser can upload
 * one file straight to Blob (see src/server/media.ts). Only signed-in admins get a token,
 * and the token only allows the checked name, type and size.
 */
export const Route = createFileRoute("/api/admin/blob-upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return json({ error: "Upload refused." }, 403);
        }
        const { currentAdmin } = await import("@/server/session");
        if (!(await currentAdmin())) return json({ error: "Please log in again." }, 401);
        const { blobUploadRules, storageMode, UploadError } = await import("@/server/media");
        try {
          if (storageMode() !== "blob") return json({ error: "Upload refused." }, 400);
          const { handleUpload } = await import("@vercel/blob/client");
          const body = (await request.json()) as Parameters<typeof handleUpload>[0]["body"];
          if (body.type !== "blob.generate-client-token") {
            return json({ error: "Upload refused." }, 400);
          }
          // No onUploadCompleted: the browser registers the file afterwards
          // (registerUploadFn), which also works when Blob can't call this server back.
          const result = await handleUpload({
            request,
            body,
            onBeforeGenerateToken: async (pathname) => blobUploadRules(pathname),
          });
          return json(result);
        } catch (error) {
          if (error instanceof UploadError) return json({ error: error.message }, 400);
          console.error("Upload token failed", error);
          return json({ error: "The upload failed. Please try again." }, 500);
        }
      },
    },
  },
});
