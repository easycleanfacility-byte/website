// The old website lived at easycleanfacility.in (ASP.NET pages such as /about.aspx and
// /servicepage.aspx?typ=...). That domain now points at this site; every request to it is
// sent in one permanent redirect to the matching page on the main domain, so links and
// search rankings built up by the old pages carry over instead of all landing on the home page.

export const MAIN_ORIGIN = "https://www.ecfsindia.com";

const legacyHost = /^(www\.)?easycleanfacility\.in$/i;

/** Old page path (lower case, no query) → new path. */
const pages: Record<string, string> = {
  "/default.aspx": "/",
  "/index.aspx": "/",
  "/index.html": "/",
  "/index-rtl.html": "/",
  "/about.aspx": "/about",
  "/about.html": "/about",
  "/testimonials.aspx": "/about",
  "/testimonials.html": "/about",
  "/gallery.aspx": "/about",
  "/contact.aspx": "/contact",
  "/contact.html": "/contact",
  "/appointment.aspx": "/contact",
  "/order-form.html": "/contact",
  "/career.aspx": "/careers",
  "/career.html": "/careers",
  "/careers.aspx": "/careers",
  "/faq.aspx": "/faq",
  "/faq.html": "/faq",
  "/services.aspx": "/services",
  "/services.html": "/services",
  "/servicepage.aspx": "/services",
  "/shop.html": "/services",
  "/blog-posts.html": "/blog",
  "/blog-posts-masonry.html": "/blog",
  "/blog-post-page.html": "/blog",
};

/** /servicepage.aspx?typ=<name>: first matching keyword wins. */
const serviceTypes: [RegExp, string][] = [
  [/commercial/, "/commercial-cleaning"],
  // "arpet": some old links spell Carpet with a look-alike first letter.
  [/arpet|deep|window|move in|move out/, "/specialised-cleaning"],
  [/apartment|house|residential|regular/, "/housekeeping-services"],
  [/hr|payroll|manpower|recruit/, "/manpower-payroll"],
  [/pest/, "/pest-control"],
  [/garden/, "/gardening"],
  [/pantry/, "/pantry-office-support"],
  [
    /integrated|comprehensive|facility|soft|technical|electric|mechanical|plumb/,
    "/integrated-facility-management",
  ],
];

function newPath(url: URL): string {
  const path = url.pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (path === "/servicepage.aspx") {
    const type = (url.searchParams.get("typ") ?? "").toLowerCase();
    for (const [pattern, target] of serviceTypes) if (pattern.test(type)) return target;
  }
  if (pages[path]) return pages[path];
  if (/^\/service-page-\d+\.html$/.test(path)) return "/services";
  // Any other old .aspx/.html page, or old ASP.NET handlers, has no counterpart.
  if (/\.(aspx|html?|axd)$/.test(path)) return "/";
  // Paths shared by both sites (/robots.txt, /sitemap.xml, /contact, ...) keep their path.
  return url.pathname;
}

/** A redirect Response when the request is for the old domain, otherwise null. */
export function legacyRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host)
    .split(",")[0]!
    .trim()
    .replace(/:\d+$/, "");
  if (!legacyHost.test(host)) return null;
  return new Response(null, {
    status: 301,
    headers: { location: MAIN_ORIGIN + newPath(url), "cache-control": "public, max-age=86400" },
  });
}
