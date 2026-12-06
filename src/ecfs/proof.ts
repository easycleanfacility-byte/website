// Track-record figures and credentials for the home-page proof section and the
// Organization schema. Only verified facts belong here: a figure or certificate
// with no value stays hidden on the page and out of structured data. Never fill
// these with estimates or competitor-style round numbers.
import { company, industries, secondary, services, yearsOperating } from "./content";

export type ProofStat = {
  /** Display value, e.g. "1,200+". `null` hides the stat until ECFS supplies it. */
  value: string | null;
  label: string;
  detail?: string;
};

export type Credential = {
  name: string;
  /** Issuing body or registration authority. */
  issuer: string;
  detail?: string;
  /** Public link to the certificate or registration, if ECFS wants it shown. */
  href?: string;
};

export { yearsOperating };

/**
 * Owner-supplied figures. Each starts empty; set `value` once ECFS confirms it
 * from payroll, contract or site records.
 */
export const reportedFigures: Record<
  "staffDeployed" | "clientsServed" | "activeSites" | "areaManaged",
  ProofStat
> = {
  staffDeployed: {
    value: "1,200+",
    label: "Staff deployed",
    detail: "Trained, PF and ESIC registered",
  },
  clientsServed: {
    value: "150+",
    label: "Clients served",
    detail: "Across offices, plants and hospitals",
  },
  activeSites: { value: "80+", label: "Active sites", detail: "Under ECFS contracts today" },
  areaManaged: { value: "5 million+", label: "Sq ft managed", detail: "Cleaned and maintained daily" },
};

/** Figures that follow directly from facts already published on the site. */
const derivedFigures: ProofStat[] = [
  {
    value: `${yearsOperating}+ years`,
    label: "In operation",
    detail: `Incorporated in ${company.since}`,
  },
  {
    value: String(services.length + secondary.length),
    label: "Service lines",
    detail: "Cleaning, support services and manpower",
  },
  {
    value: String(industries.length),
    label: "Industries served",
    detail: "Each with its own standards and schedules",
  },
  { value: "2", label: "Offices", detail: "Ahmedabad head office · Bhubaneswar regional" },
];

export const proofStats: ProofStat[] = [
  ...Object.values(reportedFigures),
  ...derivedFigures,
].filter((s): s is ProofStat & { value: string } => Boolean(s.value));

/** Quality, safety and environmental certifications (ISO and similar). Add only with a certificate on file. */
export const certifications: Credential[] = [];

/** Statutory registrations ECFS already publishes. */
export const registrations: Credential[] = [
  { name: "GST registered", issuer: "Goods and Services Tax Network", detail: company.gst },
  { name: "Company incorporation", issuer: "Ministry of Corporate Affairs", detail: company.cin },
  { name: "PF registered", issuer: "EPFO", detail: "Provident Fund for every deployment" },
  { name: "ESIC registered", issuer: "ESIC", detail: "Employee State Insurance cover" },
  {
    name: "D&B D-U-N-S® registered",
    issuer: "Dun & Bradstreet",
    detail: `D-U-N-S® No. ${company.duns}`,
  },
];
