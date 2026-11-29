// Prepared "apply by email" links for the Careers page. Applications go to the
// published company inbox; nothing is collected or stored by the site.
import { company } from "./content";
import type { JobOpening } from "./page-content/jobs";

const fields = ["Name:", "Phone:", "Preferred city:", "Experience:"];
const closing = "\n(Please attach your CV.)";

function mailto(subject: string, lines: string[]) {
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent([...lines, closing].join("\n"))}`;
}

/** General application, for candidates whose role is not listed. */
export const applyHref = mailto("Job application – [Role] – [City]", [
  fields[0]!,
  fields[1]!,
  "Preferred role:",
  ...fields.slice(2),
]);

/** Application for a specific opening, with the role filled in. */
export const applyHrefFor = (job: JobOpening) =>
  mailto(`Job application – ${job.title} – [City]`, [`Role: ${job.title}`, ...fields]);
