import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "./middleware";

export type { MediaItem, MediaKind } from "./media-types";

export const listMediaFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ kind: z.enum(["image", "video"]).optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    const { listMedia } = await import("@/server/media");
    return listMedia(data.kind);
  });

export const updateMediaAltFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ id: z.number().int(), alt: z.string().trim().max(300) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { setMediaAlt } = await import("@/server/media");
    setMediaAlt(data.id, data.alt);
    return { ok: true };
  });

export const deleteMediaFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) => z.object({ id: z.number().int() }).parse(input))
  .handler(async ({ data }) => {
    const { deleteMedia, UploadError } = await import("@/server/media");
    try {
      await deleteMedia(data.id);
      return { ok: true as const };
    } catch (error) {
      if (error instanceof UploadError) return { ok: false as const, error: error.message };
      throw error;
    }
  });
