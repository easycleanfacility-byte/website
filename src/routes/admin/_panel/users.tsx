import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { getAdmin, getEmailSettingsFn, sendTestEmailFn } from "@/ecfs/admin/auth.functions";
import { PageHeader, Panel, errorText } from "@/ecfs/admin/ui";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/_panel/users")({
  head: () => ({ meta: [{ title: "Login & email | ECFS admin" }] }),
  loader: async () => ({ admin: await getAdmin(), email: await getEmailSettingsFn() }),
  component: LoginAndEmail,
});

function LoginAndEmail() {
  const { admin, email } = Route.useLoaderData();
  const [testing, setTesting] = useState(false);

  async function sendTest() {
    setTesting(true);
    try {
      const result = await sendTestEmailFn();
      if (!result.ok) throw new Error(result.error);
      toast.success(`Test email sent to ${result.to.join(", ")}. Check the inbox (and spam).`);
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setTesting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Login & email"
        description="The admin login for this panel, and where enquiry emails go."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-1 font-semibold">Admin login</h2>
          <p className="text-sm text-muted-foreground">
            This panel has one login: <strong>{admin?.email}</strong>.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            The email and password are kept in the website&apos;s settings, not in this panel. To
            change the password, update <code>ADMIN_PASSWORD</code> in Vercel (Settings →
            Environment Variables) and redeploy. Every device is then signed out and signs in with
            the new password.
          </p>
        </Panel>
        <Panel>
          <h2 className="mb-1 font-semibold">Enquiry email notifications</h2>
          {email.enabled ? (
            <>
              <p className="text-sm text-muted-foreground">
                Each new enquiry is emailed to <strong>{email.to.join(", ")}</strong> from{" "}
                {email.from} (via {email.host}).
              </p>
              <Button className="mt-3" variant="outline" onClick={sendTest} disabled={testing}>
                {testing ? "Sending…" : "Send test email"}
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Not set up yet: enquiries are saved here but not emailed. Add the SMTP settings from{" "}
              <code>.env.example</code> to the website&apos;s settings and redeploy.
            </p>
          )}
        </Panel>
      </div>
    </>
  );
}
