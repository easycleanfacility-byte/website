import { createFileRoute } from "@tanstack/react-router";
import { pageUrl } from "@/ecfs/seo";

// Generated (not a static file) so the Sitemap line always uses the configured
// site address. Every crawler is allowed, including AI search crawlers, so the
// site can be cited in AI answers.

/** robots.txt body: allow all crawlers and point them at the sitemap. */
export function robotsText() {
  return [
    "User-agent: *",
    "Allow: /",
    // The admin panel and its API are private.
    "Disallow: /admin",
    "Disallow: /api/",
    "",
    `Sitemap: ${pageUrl("/sitemap.xml")}`,
    "",
  ].join("\n");
}

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(robotsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } }),
    },
  },
});
