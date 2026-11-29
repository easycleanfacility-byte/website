import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { listContentDocsFn } from "@/ecfs/admin/content.functions";
import { PageHeader, formatDate } from "@/ecfs/admin/ui";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/admin/_panel/pages/")({
  head: () => ({ meta: [{ title: "Page content | ECFS admin" }] }),
  loader: () => listContentDocsFn(),
  component: PagesList,
});

const groupOrder = ["Home page", "Site-wide", "Services", "Industries", "Service areas"] as const;

function PagesList() {
  const docs = Route.useLoaderData();
  return (
    <>
      <PageHeader
        title="Page content"
        description="Edit the wording, photos and videos on the website. Changes go live as soon as you save."
      />
      <div className="space-y-8">
        {groupOrder.map((group) => {
          const items = docs.filter((d) => d.group === group);
          if (!items.length) return null;
          return (
            <section key={group}>
              <h2 className="mb-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                {group}
              </h2>
              <ul className="overflow-hidden rounded-xl border bg-card">
                {items.map((doc) => (
                  <li key={doc.key} className="border-b last:border-b-0">
                    <Link
                      to="/admin/pages/$key"
                      params={{ key: doc.key }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-muted/60"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{doc.label}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {doc.path}
                          {doc.editedAt &&
                            ` · edited ${formatDate(doc.editedAt)}${doc.editedBy ? ` by ${doc.editedBy}` : ""}`}
                        </span>
                      </span>
                      {doc.editedAt && <Badge variant="secondary">Edited</Badge>}
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
