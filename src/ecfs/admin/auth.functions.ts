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
    const { authenticate, loginLimiter } = await import("@/server/auth");
    const { clientIp, startSession } = await import("@/server/session");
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

export const listAdminUsers = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const { listAdmins } = await import("@/server/auth");
    return { users: await listAdmins(), me: context.admin.id };
  });

export const addAdminUser = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z
      .object({ email: z.string().trim().email().max(254), password: z.string().max(200) })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { createAdmin } = await import("@/server/auth");
    try {
      await createAdmin(data.email, data.password);
      return { ok: true as const };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        ok: false as const,
        error: /UNIQUE/.test(message) ? "That email already has an admin account." : message,
      };
    }
  });

export const removeAdminUser = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) => z.object({ id: z.number().int() }).parse(input))
  .handler(async ({ data, context }) => {
    if (data.id === context.admin.id) {
      return { ok: false as const, error: "You can't remove your own account." };
    }
    const { deleteAdmin } = await import("@/server/auth");
    try {
      await deleteAdmin(data.id);
      return { ok: true as const };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  });

export const changeOwnPassword = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z.object({ current: z.string().max(200), next: z.string().max(200) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { authenticate, setAdminPassword } = await import("@/server/auth");
    const { startSession } = await import("@/server/session");
    if (!(await authenticate(context.admin.email, data.current))) {
      return { ok: false as const, error: "Your current password is incorrect." };
    }
    try {
      await setAdminPassword(context.admin.id, data.next);
      await startSession(context.admin.id);
      return { ok: true as const };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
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
