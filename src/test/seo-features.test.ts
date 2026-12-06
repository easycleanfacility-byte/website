import { describe, expect, it } from "vitest";

import { company, secondary, services } from "@/ecfs/content";
import { whatsappHref } from "@/ecfs/enquiry";
import { keyFacts } from "@/ecfs/facts";
import { glossary } from "@/ecfs/glossary";
import { quickAnswers } from "@/ecfs/page-content/answers";
import { findDetail } from "@/ecfs/pages";
import { certifications, reportedFigures } from "@/ecfs/proof";
import { defaultSiteOrigin, homeSchema, siteOrigin } from "@/ecfs/seo";
import { sitePagePaths } from "@/ecfs/site-pages";
import { llmsText } from "@/routes/llms[.]txt";

describe("Site address", () => {
  it("falls back to the default address when VITE_SITE_URL is not set", () => {
    expect(siteOrigin).toBe(defaultSiteOrigin);
  });
});

describe("Local business data", () => {
  it("describes both the Ahmedabad and Bhubaneswar offices", () => {
    const graph = JSON.parse(homeSchema.children)["@graph"];
    const offices = graph.filter((n: { "@type": string }) => n["@type"] === "ProfessionalService");
    expect(
      offices.map((o: { address: { addressLocality: string } }) => o.address.addressLocality),
    ).toEqual(["Ahmedabad", "Bhubaneswar"]);
  });

  it("publishes the verified social and Google profiles as sameAs", () => {
    const org = JSON.parse(homeSchema.children)["@graph"].find(
      (n: { "@type": string }) => n["@type"] === "Organization",
    );
    expect(org.sameAs).toEqual(company.profiles);
    expect(company.profiles).toContain("https://www.linkedin.com/company/easy-clean-facility/");
    expect(company.profiles).toContain("https://www.instagram.com/ecfs_india_official/");
    for (const url of company.profiles) expect(url.startsWith("https://")).toBe(true);
  });
});

describe("Structured data (SEO / GEO / AEO)", () => {
  const graph = JSON.parse(homeSchema.children)["@graph"] as Array<
    { "@type": string } & Record<string, unknown>
  >;
  const org = graph.find((n) => n["@type"] === "Organization") as unknown as {
    "@id": string;
    knowsAbout: string[];
    contactPoint: { telephone: string; contactType: string };
    description: string;
  };

  it("publishes a WebSite entity linked to the organization", () => {
    const site = graph.find((n) => n["@type"] === "WebSite") as unknown as {
      url: string;
      publisher: { "@id": string };
    };
    expect(site).toBeDefined();
    expect(site.publisher["@id"]).toBe(org["@id"]);
    expect(site.url).toBe(defaultSiteOrigin);
  });

  it("lists every service line in Organization.knowsAbout", () => {
    for (const s of [...services, ...secondary]) expect(org.knowsAbout).toContain(s.name);
    expect(org.description.length).toBeGreaterThan(0);
  });

  it("gives the organization a public contact point", () => {
    expect(org.contactPoint.telephone).toBe(company.tel);
    expect(org.contactPoint.contactType).toBe("customer service");
  });

  it("gives the organization and every office an image", () => {
    for (const n of graph) {
      if (n["@type"] === "Organization" || n["@type"] === "ProfessionalService") {
        expect(typeof n["image"]).toBe("string");
        expect((n["image"] as string).startsWith("http")).toBe(true);
      }
    }
  });

  it("expresses the staff headcount as a number when published", () => {
    const n = (org as unknown as { numberOfEmployees?: { value?: number } }).numberOfEmployees;
    if (n) expect(typeof n.value).toBe("number");
  });

  it("marks home answer content as speakable for AEO", () => {
    const wp = graph.find((n) => n["@type"] === "WebPage") as unknown as {
      speakable: { "@type": string; cssSelector: string[] };
    };
    expect(wp.speakable["@type"]).toBe("SpeakableSpecification");
    expect(wp.speakable.cssSelector.length).toBeGreaterThan(0);
  });
});

describe("Quick answers", () => {
  it("cover service pages only, with answers short enough to be quoted (40–60 words)", () => {
    const serviceSlugs = new Set([...services, ...secondary].map((s) => s.slug));
    for (const [slug, qa] of Object.entries(quickAnswers)) {
      expect(serviceSlugs.has(slug)).toBe(true);
      expect(qa.question.endsWith("?")).toBe(true);
      const words = qa.answer.split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(40);
      expect(words).toBeLessThanOrEqual(60);
    }
  });
});

describe("Glossary", () => {
  it("has unique ids and links only to real pages", () => {
    expect(new Set(glossary.map((t) => t.id)).size).toBe(glossary.length);
    for (const t of glossary) if (t.slug) expect(findDetail(t.slug)).toBeDefined();
  });

  it("is in the sitemap page list and llms.txt", () => {
    expect(sitePagePaths).toContain("/glossary");
    const text = llmsText();
    expect(text).toContain("## Glossary");
    for (const t of glossary) expect(text).toContain(t.term);
  });
});

describe("Key facts", () => {
  it("share one list between the About page and llms.txt", () => {
    const text = llmsText();
    for (const f of keyFacts) expect(text).toContain(`- ${f.label}: ${f.value}`);
  });

  it("includes a contact section with phone and email", () => {
    const text = llmsText();
    expect(text).toContain("## Contact");
    expect(text).toContain(company.phone);
    expect(text).toContain(company.email);
  });

  it("add owner figures once filled in, and omit ones still empty", () => {
    const labels = keyFacts.map((f) => f.label);
    for (const f of Object.values(reportedFigures)) {
      if (f.value) expect(labels).toContain(f.label);
      else expect(labels).not.toContain(f.label);
    }
    // Certifications only surface once a certificate is on file.
    if (certifications.length === 0) expect(labels).not.toContain("Certifications");
  });
});

describe("WhatsApp link", () => {
  it("opens a chat with the main ECFS number and a prefilled message", () => {
    const href = whatsappHref();
    expect(href.startsWith(`https://wa.me/${company.tel.slice(1)}?text=`)).toBe(true);
    expect(decodeURIComponent(href)).toContain("Hello ECFS");
  });
});
