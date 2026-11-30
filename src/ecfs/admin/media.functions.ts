import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "./middleware";

import type { SiteMediaTarget } from "./media-types";
export type { MediaItem, MediaKind, SiteMediaSlot } from "./media-types";

export const listMediaFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ kind: z.enum(["image", "video"]).optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    const { listMedia } = await import("@/server/media");
    return await listMedia(data.kind);
  });

export const updateMediaAltFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ id: z.number().int(), alt: z.string().trim().max(300) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { setMediaAlt } = await import("@/server/media");
    await setMediaAlt(data.id, data.alt);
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

/** "blob" when hosted (the browser uploads straight to Vercel Blob), "disk" when local. */
export const uploadModeFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const { storageMode, UploadError } = await import("@/server/media");
    try {
      return { mode: storageMode(), error: null };
    } catch (error) {
      if (error instanceof UploadError) return { mode: null, error: error.message };
      throw error;
    }
  });

/** After a browser-to-Blob upload: check the stored file and add it to the library. */
export const registerUploadFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ url: z.string().url().max(500), name: z.string().max(300) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { registerBlobUpload, UploadError } = await import("@/server/media");
    try {
      return { ok: true as const, item: await registerBlobUpload(data.url, data.name) };
    } catch (error) {
      if (error instanceof UploadError) return { ok: false as const, error: error.message };
      throw error;
    }
  });

const pathPart = z.union([z.string().max(100), z.number().int().min(0).max(1000)]);
const targetInput = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("doc"),
    key: z.string().min(1).max(200),
    urlPath: z.array(pathPart).min(1).max(6),
    altPath: z.array(pathPart).min(1).max(6).optional(),
  }),
  z.object({ type: z.literal("blog"), slug: z.string().min(1).max(100) }),
]);

export const listSiteMediaFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const { listSiteMedia } = await import("@/server/site-media");
    return await listSiteMedia();
  });

export const replaceSiteMediaFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z
      .object({
        target: targetInput,
        url: z
          .string()
          .trim()
          .max(500)
          .regex(/^(|\/(?!\/).*|https:\/\/.*)$/, "Use an uploaded file."),
        alt: z.string().max(300).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { replaceSiteMedia } = await import("@/server/site-media");
    try {
      await replaceSiteMedia(
        data.target as SiteMediaTarget,
        data.url,
        data.alt,
        context.admin.email,
      );
      return { ok: true as const };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  });

export const restoreSiteMediaFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) => z.object({ target: targetInput }).parse(input))
  .handler(async ({ data, context }) => {
    const { restoreSiteMedia } = await import("@/server/site-media");
    try {
      await restoreSiteMedia(data.target as SiteMediaTarget, context.admin.email);
      return { ok: true as const };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  });
