import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Apply the admin panel's stored content edits before anything renders or runs
// (see src/ecfs/content-registry.ts). At most one tiny version check every 2 seconds.
const contentMiddleware = createMiddleware().server(async ({ next }) => {
  const { ensureContentApplied } = await import("@/server/content-store");
  try {
    await ensureContentApplied();
  } catch (error) {
    // The public site still works without the database (built-in content, last edits this
    // instance loaded); only admin features and enquiries need it.
    console.error("Content edits could not be loaded", error);
  }
  return next();
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// requestMiddleware runs on every request. Admin server functions add their own
// `requireAdmin` function middleware (src/ecfs/admin/middleware.ts); append to these
// arrays, never replace them.
export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware, contentMiddleware],
}));
