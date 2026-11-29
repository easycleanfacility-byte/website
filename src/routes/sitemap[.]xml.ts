import { createFileRoute } from "@tanstack/react-router";
import { details } from "@/ecfs/pages";
import { sitePagePaths } from "@/ecfs/site-pages";
import { blogPosts } from "@/ecfs/blog";
import { pageUrl } from "@/ecfs/seo";

/** sitemap.xml body. Built per request, so published admin edits (new posts) are included. */
export function sitemapXml() {
  const urls = [
    "/",
    ...sitePagePaths,
    ...details.map(({ slug }) => `/${slug}`),
    "/blog",
    ...blogPosts.map(({ slug }) => `/blog/${slug}`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((path) => `<url><loc>${pageUrl(path)}</loc></url>`).join("")}</urlset>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(sitemapXml(), {
          headers: { "Content-Type": "application/xml; charset=utf-8" },
        }),
    },
  },
});
