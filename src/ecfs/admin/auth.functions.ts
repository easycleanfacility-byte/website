import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "./middleware";

/** The logged-in admin, or null. Used by the admin layout's beforeLoad. */
export const getAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const { currentAdmin } = await import("@/server/session");
  return await currentAdmin();
});

const loginInput = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password.").max(200),
});

export const login = createServerFn({ method: "POST" })
  .validator((input: unknown) => loginInput.parse(input))
  .handler(async ({ data }) => {
    const { adminLogin, authenticate, loginLimiter } = await import("@/server/auth");
    const { clientIp, startSession } = await import("@/server/session");
    if (!adminLogin()) {
      return {
        ok: false as const,
        error: "The admin login isn't set up yet: add ADMIN_EMAIL and ADMIN_PASSWORD.",
      };
    }
    const ip = clientIp();
    if (loginLimiter.blocked(ip)) {
      return { ok: false as const, error: "Too many attempts. Try again in 15 minutes." };
    }
    const user = await authenticate(data.email, data.password);
    if (!user) {
      loginLimiter.hit(ip);
      return { ok: false as const, error: "Email or password is incorrect." };
    }
    loginLimiter.reset(ip);
    await startSession(user.id);
    return { ok: true as const };
  });

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  const { endSession } = await import("@/server/session");
  await endSession();
  return { ok: true };
});

/** Email notification setup, without the password. */
export const getEmailSettingsFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const { emailSettings } = await import("@/server/notify");
    const s = emailSettings();
    return { enabled: s.enabled, host: s.host ?? null, from: s.from, to: s.to };
  });

export const sendTestEmailFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const { sendTestEmail } = await import("@/server/notify");
    try {
      const to = await sendTestEmail(context.admin.email);
      return { ok: true as const, to };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  });
