import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BlogEditor, emptyEntry } from "@/ecfs/admin/BlogEditor";
import { PageHeader } from "@/ecfs/admin/ui";

export const Route = createFileRoute("/admin/_panel/blog/new")({
  head: () => ({ meta: [{ title: "New post | ECFS admin" }] }),
  component: NewPost,
});

function NewPost() {
  return (
    <>
      <Link
        to="/admin/blog"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All posts
      </Link>
      <PageHeader title="New blog post" />
      <BlogEditor initial={emptyEntry()} isNew />
    </>
  );
}
