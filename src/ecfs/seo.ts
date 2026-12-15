import { company, faqs, homeCopy, managingDirector, secondary, services } from "./content";
import { photos, type FacilityImage } from "./imagery";
import { certifications, registrations, reportedFigures } from "./proof";

type ShareImage = FacilityImage & { width?: number; height?: number };
// Default link-preview image for social shares (a wide shot close to the 1.91:1 card shape).
// Read at call time so a replacement uploaded in the admin panel is used; the pixel size
// is only known for the original photo.
const originalShareUrl = photos.atrium.url;
const shareImage = (): ShareImage =>
  photos.atrium.url === originalShareUrl
    ? { ...photos.atrium, width: 1672, height: 941 }
    : { ...photos.atrium };

// Live bindings: rebuildSeo() reassigns these after admin edits (see content-registry.ts).
export let homeHeading = homeCopy.heroHeading;
export let homeTitle = `${homeHeading} | ECFS`;
export let homeDesc = homeCopy.metaDescription;
export const coverageArea = { "@type": "Country", name: company.coverage.country };
/** The company's public web address, used unless VITE_SITE_URL overrides it. */
export const defaultSiteOrigin = "https://www.ecfsindia.com";
/**
 * The site's official address for canonical links, the sitemap, robots.txt,
 * llms.txt and structured data. To serve the site from another address, set
 * VITE_SITE_URL in the build environment; nothing else needs to change.
 */
export const siteOrigin = normalizeOrigin(import.meta.env.VITE_SITE_URL) ?? defaultSiteOrigin;

function normalizeOrigin(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    return new URL(value.trim()).origin;
  } catch {
    return undefined;
  }
}
export const pageUrl = (path: string) => new URL(path, siteOrigin).href;
/** Absolute JSON-LD id of the company, shared by every page's structured data. */
export const organizationId = pageUrl("/#organization");
/** Absolute JSON-LD id of the website entity, shared across pages for entity linking. */
export const websiteId = pageUrl("/#website");
export const headMeta = (
  title: string,
  description: string,
  path: string,
  type = "website",
  image: ShareImage = shareImage(),
) => ({
  meta: [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:url", content: pageUrl(path) },
    { property: "og:image", content: pageUrl(image.url) },
    ...(image.width && image.height
      ? [
          { property: "og:image:width", content: String(image.width) },
          { property: "og:image:height", content: String(image.height) },
        ]
      : []),
    { property: "og:image:alt", content: image.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: pageUrl(image.url) },
  ],
  links: [{ rel: "canonical", href: pageUrl(path) }],
});
const address = {
  "@type": "PostalAddress",
  streetAddress: "102, Dev Primi, Corporate Road, Prahladnagar",
  addressLocality: "Ahmedabad",
  addressRegion: "Gujarat",
  postalCode: "380051",
  addressCountry: "IN",
};
const openingHoursSpecification = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: company.hours.days,
  opens: company.hours.opens,
  closes: company.hours.closes,
};
/** Numeric headcount parsed from the published "1,200+" figure, for structured data. */
const staffCount = Number((reportedFigures.staffDeployed.value ?? "").replace(/[^\d]/g, ""));
const organization = {
  "@type": "Organization",
  "@id": organizationId,
  name: company.name,
  legalName: company.legal,
  foundingDate: String(company.since),
  telephone: company.tel,
  email: company.email,
  logo: pageUrl("/ecfs-logo.png"),
  image: pageUrl(photos.atrium.url),
  duns: company.duns,
  address,
  description: `${company.legal} (ECFS) is an integrated facility management company operating across ${company.coverage.country} since ${company.since}. It provides housekeeping, commercial and deep cleaning, pest control, and PF/ESIC-compliant manpower and payroll under one accountable contract, from a head office in Ahmedabad and a regional office in Bhubaneswar.`,
  slogan: homeCopy.whyTitle,
  areaServed: coverageArea,
  // Topics ECFS is an authority on. Search engines and AI assistants read `knowsAbout`
  // to understand what the entity does; built from the published service lines so it
  // never drifts from the site.
  knowsAbout: [
    ...[...services, ...secondary].map((s) => s.name),
    "Facility management",
    "PF and ESIC statutory compliance",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: company.tel,
    email: company.email,
    contactType: "customer service",
    areaServed: "IN",
    hoursAvailable: openingHoursSpecification,
    availableLanguage: ["en", "hi", "gu", "or"],
  },
  ...(company.profiles.length > 0 && { sameAs: [...company.profiles] }),
  // Shares the proof module with the home-page Track record section; empty entries stay out.
  // Certifications (ISO and similar) and the statutory registrations ECFS already publishes
  // (GST, CIN, PF, ESIC, D-U-N-S) both become verifiable credentials on the Organization entity.
  ...((certifications.length > 0 || registrations.length > 0) && {
    hasCredential: [...certifications, ...registrations].map((c) => ({
      "@type": "EducationalOccupationalCredential",
      name: c.name,
      recognizedBy: { "@type": "Organization", name: c.issuer },
      ...(c.detail && { description: c.detail }),
      ...(c.href && { url: c.href }),
    })),
  }),
  ...(reportedFigures.staffDeployed.value && {
    numberOfEmployees: {
      "@type": "QuantitativeValue",
      description: reportedFigures.staffDeployed.value,
      ...(staffCount > 0 && { value: staffCount }),
    },
  }),
};
/** The website as an entity, linked to the organization that publishes it. */
const website = {
  "@type": "WebSite",
  "@id": websiteId,
  url: siteOrigin,
  name: company.name,
  alternateName: "ECFS",
  inLanguage: "en-IN",
  publisher: { "@id": organizationId },
};
export const managingDirectorSchema = {
  "@type": "Person",
  "@id": pageUrl("/about#managing-director"),
  name: managingDirector.name.replace(/^Mr\.\s*/, ""),
  honorificPrefix: "Mr.",
  jobTitle: managingDirector.role,
  worksFor: { "@id": organizationId },
};
const business = {
  "@type": "ProfessionalService",
  "@id": pageUrl("/#office"),
  name: company.name,
  image: pageUrl(photos.atrium.url),
  telephone: company.tel,
  email: company.email,
  address,
  openingHoursSpecification,
  areaServed: coverageArea,
  parentOrganization: { "@id": organizationId },
};
/** Bhubaneswar regional office, so ECFS can appear in Odisha local results too. */
const regionalBusiness = {
  "@type": "ProfessionalService",
  "@id": pageUrl("/#office-bhubaneswar"),
  name: `${company.name} – Bhubaneswar`,
  image: pageUrl(photos.atrium.url),
  telephone: company.tel,
  email: company.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "EB-396, Stage 2, Laxmi Sagar, Brit Colony",
    addressLocality: "Bhubaneswar",
    addressRegion: "Odisha",
    postalCode: "751006",
    addressCountry: "IN",
  },
  openingHoursSpecification,
  areaServed: { "@type": "State", name: "Odisha" },
  parentOrganization: { "@id": organizationId },
};
// Exact office coordinates were not provided. Social and listing profiles go in
// `company.profiles` (content.ts) and are published as `sameAs` once added.
export function breadcrumbs(name?: string, path?: string, parent?: { name: string; path: string }) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: pageUrl("/") },
      ...(parent
        ? [{ "@type": "ListItem", position: 2, name: parent.name, item: pageUrl(parent.path) }]
        : []),
      ...(name && path
        ? [{ "@type": "ListItem", position: parent ? 3 : 2, name, item: pageUrl(path) }]
        : []),
    ],
  };
}
export function schemaScript(items: unknown[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replaceAll(
      "<",
      "\\u003c",
    ),
  };
}
/**
 * Marks a page's concise answer content as "speakable" for voice assistants and AI
 * answer engines (AEO). `selectors` are CSS selectors for the self-contained blocks
 * worth reading aloud — a quick-answer box, an FAQ list or the page heading.
 */
export const speakableWebPage = (path: string, selectors: string[]) => ({
  "@type": "WebPage",
  "@id": `${pageUrl(path)}#webpage`,
  url: pageUrl(path),
  isPartOf: { "@id": websiteId },
  speakable: { "@type": "SpeakableSpecification", cssSelector: selectors },
});
export const faqPageSchema = (items: readonly (readonly string[])[]) => ({
  "@type": "FAQPage",
  mainEntity: items.map(([name, text]) => ({
    "@type": "Question",
    name,
    acceptedAnswer: { "@type": "Answer", text },
  })),
});
export let faqSchema = faqPageSchema(faqs);

/** Recompute values derived from editable content. Called after overrides are applied. */
export function rebuildSeo() {
  homeHeading = homeCopy.heroHeading;
  homeTitle = `${homeHeading} | ECFS`;
  homeDesc = homeCopy.metaDescription;
  faqSchema = faqPageSchema(faqs);
}
export const homeSchema = schemaScript([
  organization,
  website,
  business,
  regionalBusiness,
  breadcrumbs(),
  speakableWebPage("/", ["#top h1", "#faq summary"]),
]);
