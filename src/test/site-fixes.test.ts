import { describe, expect, it } from "vitest";

import { company, managingDirector, siteYear, yearsOperating } from "@/ecfs/content";
import { pageContentFor } from "@/ecfs/page-content";
import { privacyContent } from "@/ecfs/page-content/legal";
import { breadcrumbs, homeSchema, organizationId, siteOrigin } from "@/ecfs/seo";

describe("Year-based copy", () => {
  it("derives every 'years' figure from the one build year", () => {
    expect(siteYear).toBe(new Date().getFullYear());
    expect(yearsOperating).toBe(siteYear - company.since);
    expect(managingDirector.pillars[0][0]).toBe(`${yearsOperating}+ years`);
  });
});

describe("Privacy notice", () => {
  it("explains how contact details are stored and used, discloses earlier stored enquiries, and has no AI processing", () => {
    const text = [
      ...privacyContent.overview,
      ...privacyContent.included,
      ...privacyContent.faqs.flat(),
    ].join(" ");
    expect(text).toMatch(/stored in our database so our team can call you back/);
    expect(text).toMatch(/prepare a WhatsApp message/);
    expect(text).toMatch(/still stored in our database/);
    expect(text).not.toMatch(/AI model|Maintenance Adviser/i);
    expect(text).toMatch(/deleted/);
    expect(text).toContain(company.email);
  });

  it("renders as the Privacy Policy page content", () => {
    expect(pageContentFor("privacy-policy")).toBe(privacyContent);
  });
});

describe("Structured data", () => {
  it("uses absolute URLs for ids, logo and breadcrumbs", () => {
    expect(organizationId.startsWith(siteOrigin)).toBe(true);
    const graph = JSON.parse(homeSchema.children)["@graph"];
    const org = graph.find((n: { "@type": string }) => n["@type"] === "Organization");
    expect(org.logo.startsWith("https://")).toBe(true);
    const items = breadcrumbs("Services", "/services").itemListElement;
    for (const item of items) expect(item.item.startsWith("https://")).toBe(true);
  });

  it("keeps FAQPage markup off the home page (it lives on /faq)", () => {
    expect(homeSchema.children).not.toContain("FAQPage");
  });
});
