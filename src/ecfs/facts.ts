// Key company facts, written as short label–value pairs that search engines and
// AI assistants can quote directly. One list feeds the About page "Key facts"
// section and llms.txt, so the two never disagree. Only verified facts belong
// here; owner-supplied figures (staff, clients, sites) are added automatically
// once they are filled in proof.ts.
import { company, guarantee, industries, secondary, services, yearsOperating } from "./content";
import { certifications, reportedFigures } from "./proof";

export type KeyFact = { label: string; value: string };

export const keyFacts: KeyFact[] = [
  { label: "Company", value: `${company.name} (${company.legal})` },
  { label: "Founded", value: `${company.since} (${yearsOperating}+ years in operation)` },
  {
    label: "What ECFS does",
    value:
      "Integrated facility management: cleaning, support services and manpower under one contract",
  },
  {
    label: "Services",
    value: `${services.length + secondary.length} service lines, including housekeeping, commercial cleaning, pest control and manpower & payroll`,
  },
  { label: "Industries served", value: industries.map((i) => i.name).join(", ") },
  {
    label: "Coverage",
    value: `${company.coverage.label}, from offices in Ahmedabad and Bhubaneswar`,
  },
  { label: "Head office", value: company.head },
  { label: "Regional office", value: company.regional },
  {
    label: "Compliance",
    value: `Registered for PF and ESIC; GST ${company.gst}; CIN ${company.cin}`,
  },
  {
    label: "Staff",
    value:
      "Screened, background-checked and trained before deployment, with a named site supervisor",
  },
  ...Object.values(reportedFigures).flatMap((f) =>
    f.value ? [{ label: f.label, value: f.value }] : [],
  ),
  ...(certifications.length
    ? [{ label: "Certifications", value: certifications.map((c) => c.name).join(", ") }]
    : []),
  { label: "Service guarantee", value: guarantee },
  { label: "Response", value: "24/7 response for contracted clients" },
  { label: "Contact", value: `${company.phone} · ${company.email}` },
];
