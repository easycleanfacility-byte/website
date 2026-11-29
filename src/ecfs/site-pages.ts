import { company } from "./content";

export const sitePages = {
  services: {
    name: "Services",
    headline: "Integrated facility management services",
    description: `Explore ECFS housekeeping, commercial cleaning, pest control and manpower services across ${company.coverage.country}, from offices in Ahmedabad and Bhubaneswar.`,
  },
  industries: {
    name: "Industries",
    headline: "Industries we serve",
    description:
      "Facility management for offices, factories, hospitals, schools, retail, malls, pharma and residential societies, with services matched to each site’s needs.",
  },
  contact: {
    name: "Contact",
    headline: "Book a free site assessment",
    description: `Tell ECFS about your facility anywhere in ${company.coverage.country} for a free, no-obligation site assessment and a scoped quote. Call ${company.phone}.`,
  },
  glossary: {
    name: "Glossary",
    headline: "Facility management glossary",
    description:
      "Plain-English definitions of facility management terms, from IFM, SLAs and soft services to PF, ESIC and mechanized cleaning.",
  },
  faq: {
    name: "FAQs",
    headline: "Facility management FAQs",
    description:
      "Answers to common questions about ECFS facility management services, coverage across India, pricing, PF and ESIC compliance and free site assessments.",
  },
} as const;

export const sitePagePaths = Object.keys(sitePages).map((key) => `/${key}`);
