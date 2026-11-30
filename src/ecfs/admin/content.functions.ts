import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { blogTopicKeys, type BlogTopic } from "../blog";
import { blogStatuses, type BlogEntry } from "../content-registry";
import { requireAdmin } from "./middleware";

// ---------------------------------------------------------------- page documents

/** Groups and labels for the page-content list, with which documents have been edited. */
export const listContentDocsFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const { contentDocs } = await import("../content-registry");
    const { storedDocInfo } = await import("@/server/content-store");
    const edited = new Map((await storedDocInfo()).map((r) => [r.key.slice(4), r]));
    return contentDocs.map((doc) => ({
      key: doc.key,
      group: doc.group,
      label: doc.label,
      path: doc.path,
      editedAt: edited.get(doc.key)?.updated_at ?? null,
      editedBy: edited.get(doc.key)?.updated_by ?? null,
    }));
  });

const keyInput = z.object({ key: z.string().min(1).max(200) });

export const getContentDocFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator((input: unknown) => keyInput.parse(input))
  .handler(async ({ data }) => {
    const { defaultContent, findContentDoc } = await import("../content-registry");
    const { ensureContentApplied, storedDocInfo } = await import("@/server/content-store");
    await ensureContentApplied();
    const doc = findContentDoc(data.key);
    if (!doc) throw new Error("That content doesn't exist.");
    const stored = (await storedDocInfo()).find((r) => r.key === `doc:${data.key}`);
    return {
      key: doc.key,
      group: doc.group,
      label: doc.label,
      path: doc.path,
      fixedLength: [...(doc.fixedLength ?? [])],
      // JSON strings keep arbitrary document shapes serializable.
      value: JSON.stringify(doc.read()),
      defaultValue: JSON.stringify(defaultContent(doc.key)),
      editedAt: stored?.updated_at ?? null,
      editedBy: stored?.updated_by ?? null,
    };
  });

export const saveContentDocFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ key: z.string().min(1).max(200), value: z.string().max(500_000) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { saveDoc } = await import("@/server/content-store");
    try {
      await saveDoc(data.key, JSON.parse(data.value), context.admin.email);
      return { ok: true as const };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  });

export const resetContentDocFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) => keyInput.parse(input))
  .handler(async ({ data }) => {
    const { resetDoc } = await import("@/server/content-store");
    await resetDoc(data.key);
    return { ok: true as const };
  });

// ---------------------------------------------------------------- blog

const text = (max: number) => z.string().trim().max(max);
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const blogEntryInput = z.object({
  slug: z
    .string()
    .trim()
    .min(3, "The address needs at least 3 characters.")
    .max(80)
    .regex(slugPattern, "Use lowercase letters, numbers and hyphens only."),
  title: text(140).min(5, "Add a title."),
  description: text(300).min(20, "Add a short summary (at least 20 characters)."),
  topics: z
    .array(z.string().refine((t): t is BlogTopic => (blogTopicKeys as string[]).includes(t)))
    .min(1, "Choose at least one topic.")
    .max(blogTopicKeys.length),
  image: z.object({
    url: z
      .string()
      .trim()
      .min(1, "Choose a cover image.")
      .max(500)
      .regex(/^(\/(?!\/)|https:\/\/)/, "Use an uploaded image or an https:// address."),
    alt: text(300).min(3, "Describe the cover image."),
  }),
  sections: z
    .array(
      z.object({
        title: text(200).min(1, "Every section needs a heading."),
        text: text(10_000).optional(),
        checklist: z.array(text(500).min(1)).max(30).optional(),
      }),
    )
    .min(1, "Add at least one section.")
    .max(40),
  status: z.enum(blogStatuses),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-11-29."),
});

export const listBlogFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const { deletedBuiltInPosts, listBlogForAdmin } = await import("@/server/content-store");
    const [posts, deleted] = await Promise.all([listBlogForAdmin(), deletedBuiltInPosts()]);
    return { posts, deleted };
  });

export const getBlogFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator((input: unknown) => z.object({ slug: z.string().max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { getBlogEntry } = await import("@/server/content-store");
    const { isDefaultPost } = await import("../content-registry");
    const entry = await getBlogEntry(data.slug);
    if (!entry) throw new Error("That post doesn't exist.");
    return { entry, builtIn: isDefaultPost(data.slug) };
  });

export const saveBlogFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ entry: z.unknown(), previousSlug: z.string().max(100).optional() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const parsed = blogEntryInput.safeParse(data.entry);
    if (!parsed.success) {
      return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the post." };
    }
    const entry = {
      ...parsed.data,
      sections: parsed.data.sections.map((s) => ({
        title: s.title,
        ...(s.text ? { text: s.text } : {}),
        ...(s.checklist?.length ? { checklist: s.checklist } : {}),
      })),
    } as BlogEntry;
    const store = await import("@/server/content-store");
    const { findDetail } = await import("../pages");
    const isNew = !data.previousSlug;
    const renamed = data.previousSlug && data.previousSlug !== entry.slug;
    if ((isNew || renamed) && ((await store.blogSlugTaken(entry.slug)) || findDetail(entry.slug))) {
      return { ok: false as const, error: "That address is already used. Choose another." };
    }
    try {
      await store.saveBlogEntry(entry, context.admin.email, data.previousSlug);
      return { ok: true as const, slug: entry.slug };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  });

export const deleteBlogFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) => z.object({ slug: z.string().max(100) }).parse(input))
  .handler(async ({ data, context }) => {
    const { deleteBlogEntry } = await import("@/server/content-store");
    await deleteBlogEntry(data.slug, context.admin.email);
    return { ok: true as const };
  });

export const restoreBlogFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) => z.object({ slug: z.string().max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { restoreBlogEntry } = await import("@/server/content-store");
    try {
      await restoreBlogEntry(data.slug);
      return { ok: true as const };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  });
