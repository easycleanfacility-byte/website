// Stored content overrides (the `content` table) and their application to the site.
// Rows: "doc:<key>" for page/section documents, "blog:<slug>" for blog posts.
//
// Hosted, the site runs as several short-lived server instances, each holding its own copy of
// the content modules. Every change bumps content_version.v in the same transaction, and each
// instance compares that number (at most every CHECK_MS) to know when to reload.
import type { InStatement } from "@libsql/client";
import {
  appliedSnapshot,
  applyOverrides,
  blogEntryFromPost,
  checkDocShape,
  defaultBlogEntry,
  isDefaultPost,
  type BlogEntry,
  type BlogOverride,
  type ContentSnapshot,
} from "@/ecfs/content-registry";
import { blogPosts } from "@/ecfs/blog";
import { getDb } from "./db.ts";

const CHECK_MS = 2000;

let current: ContentSnapshot | null = null;
let version = Date.now();
/** content_version.v the current snapshot was loaded at, and when it was last compared. */
let loadedAt = -1;
let checkedAt = 0;
let pending: Promise<void> | null = null;

async function storedVersion() {
  const row = await (
    await getDb()
  ).get<{ v: number }>("SELECT v FROM content_version WHERE id = 1");
  return Number(row?.v ?? 0);
}

async function load(): Promise<ContentSnapshot> {
  const db = await getDb();
  const at = await storedVersion();
  const rows = await db.all<{ key: string; data: string }>("SELECT key, data FROM content");
  const docs: Record<string, unknown> = {};
  const blog: Record<string, BlogOverride> = {};
  for (const row of rows) {
    try {
      const value = JSON.parse(row.data) as unknown;
      if (row.key.startsWith("doc:")) {
        const key = row.key.slice(4);
        // Skip rows that no longer match the content's shape (e.g. after a code change).
        if (!checkDocShape(key, value)) docs[key] = value;
        else console.warn(`Ignoring stored content "${key}": it no longer matches the site.`);
      } else if (row.key.startsWith("blog:")) {
        blog[row.key.slice(5)] = value as BlogOverride;
      }
    } catch {
      console.warn(`Ignoring unreadable stored content "${row.key}".`);
    }
  }
  loadedAt = at;
  checkedAt = Date.now();
  // A fresh version on every load, so each process and browser re-applies after a change.
  return { v: ++version, docs, blog };
}

/**
 * Make sure this instance's content modules reflect the stored overrides. Cheap when
 * unchanged: at most one tiny query every CHECK_MS.
 */
export async function ensureContentApplied() {
  if (!current || Date.now() - checkedAt >= CHECK_MS) {
    pending ??= (async () => {
      try {
        if (!current || (await storedVersion()) !== loadedAt) current = await load();
        checkedAt = Date.now();
      } finally {
        pending = null;
      }
    })();
    await pending;
  }
  if (current && appliedSnapshot().v !== current.v) applyOverrides(current);
}

export async function reloadContent() {
  current = await load();
  applyOverrides(current);
}

const bump: InStatement = "UPDATE content_version SET v = v + 1 WHERE id = 1";

function upsert(key: string, value: unknown, by: string): InStatement {
  return {
    sql: `INSERT INTO content (key, data, updated_at, updated_by) VALUES (?, ?, datetime('now'), ?)
       ON CONFLICT(key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at,
       updated_by = excluded.updated_by`,
    args: [key, JSON.stringify(value), by],
  };
}

function remove(key: string): InStatement {
  return { sql: "DELETE FROM content WHERE key = ?", args: [key] };
}

/** Apply content changes atomically (with the version bump), then reload this instance. */
async function write(...steps: InStatement[]) {
  await (await getDb()).transaction([...steps, bump]);
  await reloadContent();
}

// ---------------------------------------------------------------- page documents

export async function storedDocInfo() {
  return (await getDb()).all<{ key: string; updated_at: string; updated_by: string | null }>(
    "SELECT key, updated_at, updated_by FROM content WHERE key LIKE 'doc:%'",
  );
}

export async function saveDoc(key: string, value: unknown, by: string) {
  const problem = checkDocShape(key, value);
  if (problem) throw new Error(problem);
  await write(upsert(`doc:${key}`, value, by));
}

export async function resetDoc(key: string) {
  await write(remove(`doc:${key}`));
}

// ---------------------------------------------------------------- blog

export type AdminBlogRow = BlogEntry & {
  builtIn: boolean;
  edited: boolean;
  updatedAt: string | null;
};

/** Every post the admin can manage: built-in posts (edited or not) plus added posts and drafts. */
export async function listBlogForAdmin(): Promise<AdminBlogRow[]> {
  await ensureContentApplied();
  const rows = await (
    await getDb()
  ).all<{ key: string; data: string; updated_at: string }>(
    "SELECT key, data, updated_at FROM content WHERE key LIKE 'blog:%'",
  );
  const stored = new Map(
    rows.map((r) => [
      r.key.slice(5),
      { value: JSON.parse(r.data) as BlogOverride, at: r.updated_at },
    ]),
  );
  const result: AdminBlogRow[] = [];
  for (const [slug, { value, at }] of stored) {
    if ("deleted" in value) continue;
    result.push({ ...value, builtIn: isDefaultPost(slug), edited: true, updatedAt: at });
  }
  for (const post of blogPosts) {
    if (stored.has(post.slug)) continue;
    result.push({ ...blogEntryFromPost(post), builtIn: true, edited: false, updatedAt: null });
  }
  return result.sort(
    (a, b) =>
      Number(b.status === "draft") - Number(a.status === "draft") ||
      b.publishedAt.localeCompare(a.publishedAt),
  );
}

export async function getBlogEntry(slug: string): Promise<BlogEntry | null> {
  const row = await (
    await getDb()
  ).get<{ data: string }>("SELECT data FROM content WHERE key = ?", `blog:${slug}`);
  if (row) {
    const value = JSON.parse(row.data) as BlogOverride;
    return "deleted" in value ? null : value;
  }
  return defaultBlogEntry(slug) ?? null;
}

/** Slugs in use: stored posts (including deleted built-ins) and built-in posts. */
export async function blogSlugTaken(slug: string) {
  return (
    isDefaultPost(slug) ||
    !!(await (await getDb()).get("SELECT 1 FROM content WHERE key = ?", `blog:${slug}`))
  );
}

export async function saveBlogEntry(entry: BlogEntry, by: string, previousSlug?: string) {
  const steps: InStatement[] = [];
  if (previousSlug && previousSlug !== entry.slug) {
    if (isDefaultPost(previousSlug)) throw new Error("Built-in posts keep their address.");
    steps.push(remove(`blog:${previousSlug}`));
  }
  steps.push(upsert(`blog:${entry.slug}`, entry, by));
  await write(...steps);
}

export async function deleteBlogEntry(slug: string, by: string) {
  await write(
    isDefaultPost(slug)
      ? upsert(`blog:${slug}`, { slug, deleted: true }, by)
      : remove(`blog:${slug}`),
  );
}

/** Undo all edits to a built-in post (including a deletion). */
export async function restoreBlogEntry(slug: string) {
  if (!isDefaultPost(slug)) throw new Error("Only built-in posts can be restored.");
  await write(remove(`blog:${slug}`));
}

export async function deletedBuiltInPosts() {
  const rows = await (
    await getDb()
  ).all<{ key: string; data: string }>("SELECT key, data FROM content WHERE key LIKE 'blog:%'");
  return rows.filter((r) => "deleted" in (JSON.parse(r.data) as object)).map((r) => r.key.slice(5));
}
