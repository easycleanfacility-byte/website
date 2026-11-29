import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  addAdminUser,
  changeOwnPassword,
  listAdminUsers,
  removeAdminUser,
} from "@/ecfs/admin/auth.functions";
import { PageHeader, Panel, errorText, formatDate, unwrap } from "@/ecfs/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/_panel/users")({
  head: () => ({ meta: [{ title: "Admins | ECFS admin" }] }),
  loader: () => listAdminUsers(),
  component: AdminUsers,
});

function AdminUsers() {
  const { users, me } = Route.useLoaderData();
  const router = useRouter();

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      unwrap(
        await addAdminUser({
          data: { email: String(data.get("email")), password: String(data.get("password")) },
        }),
      );
      form.reset();
      toast.success("Admin added.");
      await router.invalidate();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  async function remove(id: number, email: string) {
    if (!window.confirm(`Remove ${email}? They will no longer be able to sign in.`)) return;
    try {
      unwrap(await removeAdminUser({ data: { id } }));
      toast.success("Admin removed.");
      await router.invalidate();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("next") !== data.get("repeat")) {
      toast.error("The new passwords don't match.");
      return;
    }
    try {
      unwrap(
        await changeOwnPassword({
          data: { current: String(data.get("current")), next: String(data.get("next")) },
        }),
      );
      form.reset();
      toast.success("Password changed. Other devices have been signed out.");
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  return (
    <>
      <PageHeader title="Admins" description="People who can sign in to this panel." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-3 font-semibold">Admin accounts</h2>
          <ul className="divide-y">
            {users.map((user) => (
              <li key={user.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {user.email}{" "}
                    {user.id === me && <span className="text-muted-foreground">(you)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Added {formatDate(user.created_at)}
                  </p>
                </div>
                {user.id !== me && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${user.email}`}
                    onClick={() => remove(user.id, user.email)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Panel>
        <div className="space-y-6">
          <Panel>
            <h2 className="mb-3 font-semibold">Add an admin</h2>
            <form onSubmit={add} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="new-email">Email</Label>
                <Input id="new-email" name="email" type="email" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-password">Password (at least 10 characters)</Label>
                <Input
                  id="new-password"
                  name="password"
                  type="password"
                  minLength={10}
                  autoComplete="new-password"
                  required
                />
              </div>
              <Button type="submit">Add admin</Button>
            </form>
          </Panel>
          <Panel>
            <h2 className="mb-3 font-semibold">Change your password</h2>
            <form onSubmit={changePassword} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="current">Current password</Label>
                <Input
                  id="current"
                  name="current"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="next">New password</Label>
                <Input
                  id="next"
                  name="next"
                  type="password"
                  minLength={10}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="repeat">Repeat new password</Label>
                <Input
                  id="repeat"
                  name="repeat"
                  type="password"
                  minLength={10}
                  autoComplete="new-password"
                  required
                />
              </div>
              <Button type="submit">Change password</Button>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}
