import { areas, company, companyProfile, industries, secondary, services } from "./content";
export type Detail = { slug: string; name: string; text: string; kind: string; lines?: string[] };
export const aboutPage: Detail = {
  slug: "about",
  name: "About Easy Clean Facility Services",
  text: `Since ${company.since}, ECFS has combined cleaning, support services and trained manpower under one accountable contract, serving sites across ${company.coverage.country} from Ahmedabad.`,
  kind: "Company",
  lines: [
    "Led by Managing Director Mr. Prafulla Behera.",
    `Mission: ${companyProfile.mission}`,
    `Vision: ${companyProfile.vision}`,
    `Values: ${companyProfile.values.join(" · ")}.`,
  ],
};
const buildDetails = (): Detail[] => [
  ...[...services, ...secondary].map(({ slug, name, text }) => ({
    slug,
    name,
    text,
    kind: "Services",
  })),
  ...industries.map(({ slug, name, text }) => ({ slug, name, text, kind: "Industries" })),
  ...areas.map((s) => ({ ...s, name: `Facility Management in ${s.name}`, kind: "Service Areas" })),
  aboutPage,
  {
    slug: "careers",
    name: "Careers at ECFS",
    text: "Build a career in facility management, from housekeeping and mechanized cleaning to supervisory and operations roles.",
    kind: "Company",
    lines: [
      "Statutory benefits, structured training and opportunities to grow.",
      "Send your CV with your preferred role and city.",
    ],
  },
  {
    slug: "privacy-policy",
    name: "Privacy Policy",
    text: "What this website collects when you contact ECFS, why, who processes it and how to have it corrected or deleted.",
    kind: "Legal",
    lines: [`For privacy questions, contact ${company.email}.`],
  },
  {
    slug: "terms",
    name: "Terms & Conditions",
    text: "Service scope, pricing and schedules are agreed in the written proposal and service-level agreement for each site.",
    kind: "Legal",
    lines: [`For questions about service terms, contact ${company.email}.`],
  },
];
export const details: Detail[] = buildDetails();
/** Recompute after admin edits to service, industry or area names and summaries. */
export function rebuildDetails() {
  details.splice(0, details.length, ...buildDetails());
}
export const findDetail = (slug: string) => details.find((page) => page.slug === slug);

/**
 * Detail pages that no longer exist. Their old addresses permanently redirect to the
 * Services page so existing links and bookmarks don't end on a 404.
 */
export const retiredDetails: ReadonlySet<string> = new Set([
  // ECFS stopped offering electro-mechanical / MEP maintenance.
  "mep-maintenance",
]);

export function detailDirectory(kind: string) {
  switch (kind) {
    case "Services":
      return { name: "Services", path: "/services" } as const;
    case "Industries":
      return { name: "Industries", path: "/industries" } as const;
    case "Service Areas":
      return { name: "Services", path: "/services" } as const;
    case "Company":
      return { name: "About", path: "/about" } as const;
    default:
      return undefined;
  }
}
