import { createMiddleware } from "@tanstack/react-start";

/**
 * Every admin server function uses this. The session is checked on the server for each
 * call, so hiding admin pages in the browser is never the only protection.
 */
export const requireAdmin = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { currentAdmin } = await import("@/server/session");
  const admin = await currentAdmin();
  if (!admin) throw new Error("Your admin session has ended. Please log in again.");
  return next({ context: { admin } });
});
