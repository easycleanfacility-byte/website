import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Users,
} from "lucide-react";
import { getAdmin, logout } from "@/ecfs/admin/auth.functions";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/admin/_panel")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  beforeLoad: async () => {
    const admin = await getAdmin();
    if (!admin) throw redirect({ to: "/admin/login" });
    return { admin };
  },
  component: AdminLayout,
  errorComponent: AdminError,
});

/** Shown when an admin page fails to load, most often because the database isn't connected. */
function AdminError({ error, reset }: ErrorComponentProps) {
  const message = error instanceof Error ? error.message : String(error);
  const noDatabase = /database|TURSO|libsql|SQLITE|fetch failed/i.test(message);
  return (
    <main className="grid min-h-screen place-items-center bg-muted/40 px-4">
      <div className="w-full max-w-lg space-y-4 rounded-2xl border bg-card p-8 shadow-sm">
        <h1 className="text-xl font-semibold">
          {noDatabase ? "The database isn't connected yet" : "This admin page didn't load"}
        </h1>
        {noDatabase ? (
          <p className="text-sm text-muted-foreground">
            You're signed in, but enquiries, blog posts, page edits and uploads are saved in the
            database, and the website can't reach it. In Vercel, open <strong>Storage</strong>,
            connect a <strong>Turso</strong> database (and a public <strong>Blob</strong> store for
            uploads) to this project, then redeploy.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{message}</p>
        )}
        <div className="flex flex-wrap gap-2 text-sm">
          <button type="button" onClick={reset} className="rounded-lg border px-3 py-2">
            Try again
          </button>
          <Link to="/admin/users" className="rounded-lg border px-3 py-2">
            Login & email
          </Link>
          <a href="/" className="rounded-lg border px-3 py-2">
            View website
          </a>
        </div>
      </div>
    </main>
  );
}

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { to: "/admin/blog", label: "Blog", icon: Newspaper },
  { to: "/admin/pages", label: "Page content", icon: FileText },
  { to: "/admin/media", label: "Images & videos", icon: ImageIcon },
  { to: "/admin/users", label: "Login & email", icon: Users },
] as const;

function AdminLayout() {
  const { admin } = Route.useRouteContext();
  const router = useRouter();

  async function signOut() {
    await logout();
    await router.invalidate();
    await router.navigate({ to: "/admin/login" });
  }

  return (
    <div className="min-h-screen bg-muted/40 text-foreground md:flex">
      <aside className="border-b bg-card md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:block md:px-5 md:py-5">
          <Link to="/admin" className="flex items-center gap-2 font-bold">
            <img src="/ecfs-icon-32.png" alt="" className="size-7" />
            ECFS admin
          </Link>
          <p className="hidden truncate pt-1 text-xs text-muted-foreground md:block">
            {admin.email}
          </p>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground md:hidden"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-1 md:flex-col md:px-3 md:pb-0"
        >
          {nav.map(({ to, label, icon: Icon, ...rest }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: "exact" in rest }}
              className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              activeProps={{ className: "bg-muted !text-foreground" }}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden space-y-1 border-t p-3 md:block">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ExternalLink className="size-4" /> View website
          </a>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 p-4 md:p-8">
        <Outlet />
      </main>
      <Toaster position="top-right" richColors />
    </div>
  );
}
