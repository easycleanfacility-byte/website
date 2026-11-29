// Facility management glossary. Each definition is a short, quotable answer to
// "what is X?", which search answer boxes and AI assistants reuse. Where ECFS
// offers the service, `slug` links the term to that page. The same entries feed
// the visible /glossary page, its DefinedTermSet structured data and llms.txt.

export type GlossaryTerm = {
  id: string;
  term: string;
  definition: string;
  /** ECFS detail page for this service, if there is one. */
  slug?: string;
};

export const glossary: readonly GlossaryTerm[] = [
  {
    id: "integrated-facility-management",
    term: "Integrated facility management (IFM)",
    definition:
      "A single contract that combines several facility services, such as cleaning, support services and manpower, for a building or campus, managed by one provider with one point of contact, one invoice and agreed service levels.",
    slug: "integrated-facility-management",
  },
  {
    id: "soft-services",
    term: "Soft services",
    definition:
      "Facility services that keep a space clean, safe and comfortable for people, such as housekeeping, pest control, gardening, pantry and front-office support.",
  },
  {
    id: "sla",
    term: "Service level agreement (SLA)",
    definition:
      "The written part of a facility contract that defines what will be delivered, how often, to what standard and how quickly issues will be fixed, along with how performance is measured and reviewed.",
  },
  {
    id: "housekeeping",
    term: "Housekeeping",
    definition:
      "The routine cleaning that keeps premises hygienic and presentable: sweeping, mopping, dusting, washroom sanitation, waste collection and restocking consumables.",
    slug: "housekeeping-services",
  },
  {
    id: "mechanized-cleaning",
    term: "Mechanized cleaning",
    definition:
      "Cleaning large floor areas with machines such as scrubber-driers, single-disc machines and industrial vacuums, which is faster and more consistent than manual mopping.",
    slug: "housekeeping-services",
  },
  {
    id: "scrubber-drier",
    term: "Scrubber-drier",
    definition:
      "A floor-cleaning machine that scrubs, rinses and vacuums the floor dry in one pass, used in lobbies, malls, factories and other large spaces.",
  },
  {
    id: "deep-cleaning",
    term: "Deep cleaning",
    definition:
      "Periodic, intensive cleaning of areas and surfaces that daily housekeeping does not reach, such as behind equipment, high surfaces, grout and upholstery.",
    slug: "housekeeping-services",
  },
  {
    id: "facade-cleaning",
    term: "Façade cleaning",
    definition:
      "Cleaning the exterior glass and cladding of a building, often at height, using trained crews and access equipment such as ropes or gondolas.",
    slug: "specialised-cleaning",
  },
  {
    id: "integrated-pest-management",
    term: "Integrated pest management (IPM)",
    definition:
      "An ongoing pest control programme that combines inspection, targeted treatment, monitoring and prevention, rather than relying on one-off spraying.",
    slug: "pest-control",
  },
  {
    id: "manpower-outsourcing",
    term: "Manpower outsourcing",
    definition:
      "Hiring staff such as housekeepers, pantry staff or front-office workers through a provider that keeps them on its own payroll and manages their statutory compliance.",
    slug: "manpower-payroll",
  },
  {
    id: "labour-contractor",
    term: "Labour contractor",
    definition:
      "A firm that supplies workers to another company's site while employing them itself: it pays their wages, handles statutory contributions such as PF and ESIC, and keeps the related records.",
    slug: "labour-contractor-services",
  },
  {
    id: "pf",
    term: "PF (Provident Fund)",
    definition:
      "India's mandatory retirement savings scheme run by the EPFO, to which employers and eligible employees each contribute a share of wages every month.",
    slug: "manpower-payroll",
  },
  {
    id: "esic",
    term: "ESIC (Employees' State Insurance)",
    definition:
      "India's social security scheme that gives eligible employees medical care and cash benefits for sickness, maternity and employment injury, funded by employer and employee contributions.",
    slug: "manpower-payroll",
  },
  {
    id: "statutory-compliance",
    term: "Statutory compliance",
    definition:
      "Meeting the legal obligations of employing staff, such as PF, ESIC, minimum wages and GST, including the payments, records and filings they require.",
  },
  {
    id: "site-supervisor",
    term: "Site supervisor",
    definition:
      "The person who leads a facility team on site: allocating duties, checking attendance, running daily checklists and quality audits, and reporting issues.",
  },
  {
    id: "site-assessment",
    term: "Site assessment",
    definition:
      "A walk-through of the premises to understand its size, use, hygiene standards and equipment before a facility provider proposes staffing, schedules and pricing.",
  },
  {
    id: "multi-site-contract",
    term: "Multi-site contract",
    definition:
      "One facility management agreement that covers several locations, with consistent service levels, a single point of contact and reporting for each site.",
  },
];
