// Stored content overrides (the `content` table) and their application to the site.
// Rows: "doc:<key>" for page/section documents, "blog:<slug>" for blog posts.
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

let current: ContentSnapshot | null = null;
let version = Date.now();

function load(): ContentSnapshot {
  const rows = getDb().prepare("SELECT key, data FROM content").all() as {
    key: string;
    data: string;
  }[];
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
  // A fresh version on every load, so each process and browser re-applies after a change.
  return { v: ++version, docs, blog };
}

/** Make sure this process's content modules reflect the stored overrides. Cheap when unchanged. */
export function ensureContentApplied() {
  current ??= load();
  if (appliedSnapshot().v !== current.v) applyOverrides(current);
}

export function reloadContent() {
  current = load();
  applyOverrides(current);
}

function upsert(key: string, value: unknown, by: string) {
  getDb()
    .prepare(
      `INSERT INTO content (key, data, updated_at, updated_by) VALUES (?, ?, datetime('now'), ?)
       ON CONFLICT(key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at,
       updated_by = excluded.updated_by`,
    )
    .run(key, JSON.stringify(value), by);
}

function remove(key: string) {
  getDb().prepare("DELETE FROM content WHERE key = ?").run(key);
}

// ---------------------------------------------------------------- page documents

export function storedDocInfo() {
  return getDb()
    .prepare("SELECT key, updated_at, updated_by FROM content WHERE key LIKE 'doc:%'")
    .all() as { key: string; updated_at: string; updated_by: string | null }[];
}

export function saveDoc(key: string, value: unknown, by: string) {
  const problem = checkDocShape(key, value);
  if (problem) throw new Error(problem);
  upsert(`doc:${key}`, value, by);
  reloadContent();
}

export function resetDoc(key: string) {
  remove(`doc:${key}`);
  reloadContent();
}

// ---------------------------------------------------------------- blog

export type AdminBlogRow = BlogEntry & {
  builtIn: boolean;
  edited: boolean;
  updatedAt: string | null;
};

/** Every post the admin can manage: built-in posts (edited or not) plus added posts and drafts. */
export function listBlogForAdmin(): AdminBlogRow[] {
  ensureContentApplied();
  const rows = getDb()
    .prepare("SELECT key, data, updated_at FROM content WHERE key LIKE 'blog:%'")
    .all() as { key: string; data: string; updated_at: string }[];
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

export function getBlogEntry(slug: string): BlogEntry | null {
  const row = getDb().prepare("SELECT data FROM content WHERE key = ?").get(`blog:${slug}`) as
    { data: string } | undefined;
  if (row) {
    const value = JSON.parse(row.data) as BlogOverride;
    return "deleted" in value ? null : value;
  }
  return defaultBlogEntry(slug) ?? null;
}

/** Slugs in use: stored posts (including deleted built-ins) and built-in posts. */
export function blogSlugTaken(slug: string) {
  return (
    isDefaultPost(slug) ||
    !!getDb().prepare("SELECT 1 FROM content WHERE key = ?").get(`blog:${slug}`)
  );
}

export function saveBlogEntry(entry: BlogEntry, by: string, previousSlug?: string) {
  const db = getDb();
  db.exec("BEGIN");
  try {
    if (previousSlug && previousSlug !== entry.slug) {
      if (isDefaultPost(previousSlug)) throw new Error("Built-in posts keep their address.");
      remove(`blog:${previousSlug}`);
    }
    upsert(`blog:${entry.slug}`, entry, by);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  reloadContent();
}

export function deleteBlogEntry(slug: string, by: string) {
  if (isDefaultPost(slug)) upsert(`blog:${slug}`, { slug, deleted: true }, by);
  else remove(`blog:${slug}`);
  reloadContent();
}

/** Undo all edits to a built-in post (including a deletion). */
export function restoreBlogEntry(slug: string) {
  if (!isDefaultPost(slug)) throw new Error("Only built-in posts can be restored.");
  remove(`blog:${slug}`);
  reloadContent();
}

export function deletedBuiltInPosts() {
  return (
    getDb().prepare("SELECT key FROM content WHERE key LIKE 'blog:%'").all() as { key: string }[]
  )
    .map((r) => r.key.slice(5))
    .filter((slug) => {
      const entry = getDb()
        .prepare("SELECT data FROM content WHERE key = ?")
        .get(`blog:${slug}`) as {
        data: string;
      };
      return "deleted" in (JSON.parse(entry.data) as object);
    });
}
