import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { ExternalLink, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { deleteBlogFn, listBlogFn, restoreBlogFn } from "@/ecfs/admin/content.functions";
import { PageHeader, errorText, formatDate } from "@/ecfs/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/_panel/blog/")({
  head: () => ({ meta: [{ title: "Blog | ECFS admin" }] }),
  loader: () => listBlogFn(),
  component: BlogList,
});

function BlogList() {
  const { posts, deleted } = Route.useLoaderData();
  const router = useRouter();

  async function remove(slug: string, title: string) {
    if (!window.confirm(`Delete “${title}”? It will disappear from the website.`)) return;
    try {
      await deleteBlogFn({ data: { slug } });
      toast.success("Post deleted.");
      await router.invalidate();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  async function restore(slug: string) {
    try {
      const result = await restoreBlogFn({ data: { slug } });
      if (!result.ok) throw new Error(result.error);
      toast.success("Post restored to its original version.");
      await router.invalidate();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  return (
    <>
      <PageHeader
        title="Blog"
        description="Write new guides, edit existing ones, or unpublish them."
        actions={
          <Button asChild>
            <Link to="/admin/blog/new">
              <Plus className="size-4" /> New post
            </Link>
          </Button>
        }
      />
      <ul className="overflow-hidden rounded-xl border bg-card">
        {posts.map((post) => (
          <li
            key={post.slug}
            className="flex flex-wrap items-center gap-3 border-b px-4 py-3 last:border-b-0"
          >
            <img
              src={post.image.url}
              alt=""
              className="hidden h-12 w-20 shrink-0 rounded object-cover sm:block"
            />
            <div className="min-w-0 flex-1">
              <Link
                to="/admin/blog/$slug"
                params={{ slug: post.slug }}
                className="block truncate font-semibold hover:underline"
              >
                {post.title}
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                /blog/{post.slug}
                {post.updatedAt && ` · edited ${formatDate(post.updatedAt)}`}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Badge variant={post.status === "published" ? "secondary" : "outline"}>
                {post.status === "published" ? "Published" : "Draft"}
              </Badge>
              {post.status === "published" && (
                <Button asChild variant="ghost" size="icon" aria-label="View on website">
                  <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              )}
              <Button asChild variant="ghost" size="icon" aria-label={`Edit ${post.title}`}>
                <Link to="/admin/blog/$slug" params={{ slug: post.slug }}>
                  <Pencil className="size-4" />
                </Link>
              </Button>
              {post.builtIn && post.edited && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Undo edits"
                  title="Undo edits"
                  onClick={() => restore(post.slug)}
                >
                  <RotateCcw className="size-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${post.title}`}
                onClick={() => remove(post.slug, post.title)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {deleted.length > 0 && (
        <div className="mt-6 rounded-xl border bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold">Deleted built-in posts</h2>
          <ul className="space-y-1 text-sm">
            {deleted.map((slug) => (
              <li key={slug} className="flex items-center justify-between gap-2">
                <span className="truncate text-muted-foreground">/blog/{slug}</span>
                <Button variant="outline" size="sm" onClick={() => restore(slug)}>
                  <RotateCcw className="size-4" /> Restore
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
