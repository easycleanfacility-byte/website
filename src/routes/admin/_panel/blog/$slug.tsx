import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BlogEditor } from "@/ecfs/admin/BlogEditor";
import { getBlogFn } from "@/ecfs/admin/content.functions";
import { PageHeader } from "@/ecfs/admin/ui";

export const Route = createFileRoute("/admin/_panel/blog/$slug")({
  head: () => ({ meta: [{ title: "Edit post | ECFS admin" }] }),
  loader: ({ params }) => getBlogFn({ data: { slug: params.slug } }),
  component: EditPost,
});

function EditPost() {
  const { entry, builtIn } = Route.useLoaderData();
  return (
    <>
      <Link
        to="/admin/blog"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All posts
      </Link>
      <PageHeader title="Edit blog post" description={entry.title} />
      {/* Remount when switching posts so the form starts from that post. */}
      <BlogEditor key={entry.slug} initial={entry} isNew={false} builtIn={builtIn} />
    </>
  );
}
