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

  it("keeps empty certifications out of the page and the schema", () => {
    render(<TrackRecord />);
    const schema = homeSchema.children;
    if (certifications.length === 0) {
      expect(screen.queryByRole("heading", { name: "Certifications" })).not.toBeInTheDocument();
      expect(schema).not.toContain("hasCredential");
    } else {
      expect(schema).toContain("hasCredential");
    }
  });
});
