import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MissionVision, WhoWeAre } from "@/ecfs/About";
import { applyHrefFor } from "@/ecfs/careers-apply";
import { CareersBody } from "@/ecfs/Careers";
import { company, companyProfile } from "@/ecfs/content";
import { careerSteps, careersContent } from "@/ecfs/page-content/directories";
import { jobOpenings } from "@/ecfs/page-content/jobs";
import { aboutPage } from "@/ecfs/pages";
import { yearsOperating } from "@/ecfs/proof";

describe("About page sections", () => {
  it("tells the company story with the years-of-experience badge", () => {
    render(<WhoWeAre />);
    expect(
      screen.getByRole("heading", { name: /trained people and clear accountability/ }),
    ).toBeInTheDocument();
    expect(screen.getByText(`${yearsOperating}+`)).toBeInTheDocument();
  });

  it("shows the same mission and vision as the About summary lines", () => {
    render(<MissionVision />);
    expect(screen.getByText(companyProfile.mission)).toBeInTheDocument();
    expect(screen.getByText(companyProfile.vision)).toBeInTheDocument();
    expect(aboutPage.lines).toContain(`Mission: ${companyProfile.mission}`);
  });
});

describe("Careers page", () => {
  it("lists every opening, application step and FAQ", () => {
    render(<CareersBody />);
    for (const job of jobOpenings)
      expect(screen.getByRole("heading", { name: job.title })).toBeInTheDocument();
    for (const [step] of careerSteps) expect(screen.getByText(step)).toBeInTheDocument();
    for (const [q] of careersContent.faqs) expect(screen.getByText(q)).toBeInTheDocument();
  });

  it("covers the roles ECFS asked to advertise", () => {
    const titles = jobOpenings.map((j) => j.title).join(" | ");
    for (const role of [/HR/, /Sales/, /Housekeeping/, /Operations Manager/, /Client/])
      expect(titles).toMatch(role);
    expect(new Set(jobOpenings.map((j) => j.slug)).size).toBe(jobOpenings.length);
  });

  it("filters openings by team", () => {
    render(<CareersBody />);
    fireEvent.click(screen.getByRole("button", { name: /^Corporate/ }));
    const corporate = jobOpenings.filter((j) => j.department === "Corporate");
    expect(screen.getAllByRole("heading", { level: 3, name: /./ })).toEqual(
      expect.arrayContaining(corporate.map((j) => screen.getByRole("heading", { name: j.title }))),
    );
    const other = jobOpenings.find((j) => j.department !== "Corporate")!;
    expect(screen.queryByRole("heading", { name: other.title })).not.toBeInTheDocument();
  });

  it("applies by email with the role in the subject", () => {
    render(<CareersBody />);
    const job = jobOpenings[0]!;
    expect(applyHrefFor(job)).toMatch(new RegExp(`^mailto:${company.email}\\?subject=`));
    expect(decodeURIComponent(applyHrefFor(job))).toContain(job.title);
    // Details start collapsed but stay in the HTML for search engines.
    const links = screen.getAllByRole("link", { name: /Apply for this role/, hidden: true });
    expect(links).toHaveLength(jobOpenings.length);
  });

  it("expands a job's details from a button that reports its state", () => {
    render(<CareersBody />);
    const job = jobOpenings[0]!;
    const toggle = screen.getByRole("button", { name: new RegExp(`View details.*${job.title}`) });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("link", { name: new RegExp(`Apply for this role.*${job.title}`) }),
    ).toBeVisible();
    // Job titles are real headings, so screen-reader users can jump between them.
    expect(screen.getByRole("heading", { level: 3, name: job.title })).toBeInTheDocument();
  });
});
