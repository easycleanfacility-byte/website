import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { company } from "@/ecfs/content";
import { certifications, proofStats, registrations, reportedFigures } from "@/ecfs/proof";
import { TrackRecord } from "@/ecfs/Sections";
import { homeSchema } from "@/ecfs/seo";

describe("Track record section", () => {
  it("shows only figures that have a value", () => {
    render(<TrackRecord />);
    for (const stat of proofStats) expect(screen.getByText(stat.label)).toBeInTheDocument();
    for (const figure of Object.values(reportedFigures)) {
      if (!figure.value) expect(screen.queryByText(figure.label)).not.toBeInTheDocument();
    }
  });

  it("lists the published statutory registrations", () => {
    render(<TrackRecord />);
    expect(screen.getByText(company.gst)).toBeInTheDocument();
    expect(screen.getByText(company.cin)).toBeInTheDocument();
    for (const r of registrations) expect(screen.getByText(r.name)).toBeInTheDocument();
  });

  it("keeps empty certifications off the page but publishes real registrations in the schema", () => {
    render(<TrackRecord />);
    if (certifications.length === 0) {
      expect(screen.queryByRole("heading", { name: "Certifications" })).not.toBeInTheDocument();
    }
    const graph = JSON.parse(homeSchema.children)["@graph"] as { "@type"?: string }[];
    const org = graph.find((n) => n["@type"] === "Organization") as {
      hasCredential?: { name: string }[];
    };
    const credentials = org.hasCredential ?? [];
    // Real statutory registrations become verifiable credentials; empty certifications add nothing.
    expect(credentials).toHaveLength(certifications.length + registrations.length);
    for (const r of registrations) {
      expect(credentials.some((c) => c.name === r.name)).toBe(true);
    }
  });
});
