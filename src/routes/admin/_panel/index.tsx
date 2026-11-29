import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Image as ImageIcon, Newspaper } from "lucide-react";
import { listEnquiriesFn } from "@/ecfs/admin/enquiries.functions";
import { PageHeader, Panel, StatusBadge, formatDate } from "@/ecfs/admin/ui";

export const Route = createFileRoute("/admin/_panel/")({
  head: () => ({ meta: [{ title: "Dashboard | ECFS admin" }] }),
  loader: () => listEnquiriesFn({ data: { status: "all", q: "" } }),
  component: Dashboard,
});

const shortcuts = [
  { to: "/admin/blog", label: "Write a blog post", icon: Newspaper },
  { to: "/admin/pages", label: "Edit page content", icon: FileText },
  { to: "/admin/media", label: "Upload images and videos", icon: ImageIcon },
] as const;

function Dashboard() {
  const { enquiries, counts } = Route.useLoaderData();
  const latest = enquiries.slice(0, 6);
  return (
    <>
      <PageHeader title="Dashboard" description="An overview of the ECFS website." />
      <div className="mb-6 grid grid-cols-3 gap-3 md:gap-4">
        {(
          [
            ["New enquiries", counts.new],
            ["Contacted", counts.contacted],
            ["All enquiries", counts.total],
          ] as const
        ).map(([label, value]) => (
          <Panel key={label}>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </Panel>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Latest enquiries</h2>
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          {latest.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <ul className="divide-y">
              {latest.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {e.name} <span className="text-muted-foreground">· {e.city}</span>
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {e.service} · {formatDate(e.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={e.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <h2 className="mb-3 font-semibold">Quick links</h2>
          <ul className="space-y-1">
            {shortcuts.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium hover:bg-muted"
                >
                  <Icon className="size-4 text-muted-foreground" /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
