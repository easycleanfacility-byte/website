// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import {
  applyOverrides,
  checkDocShape,
  contentDocs,
  defaultContent,
  emptySnapshot,
  type ContentSnapshot,
} from "@/ecfs/content-registry";
import { blogPosts, findBlogPost, retiredBlogSlugs } from "@/ecfs/blog";
import { homeCopy, services, trust } from "@/ecfs/content";
import { findDetail } from "@/ecfs/pages";
import { pageContentFor } from "@/ecfs/page-content";
import { faqSchema, homeTitle } from "@/ecfs/seo";
import { photos } from "@/ecfs/imagery";

let v = 1;
const snap = (docs: Record<string, unknown>, blog: Record<string, unknown> = {}) =>
  ({ v: v++, docs, blog }) as ContentSnapshot;
const reset = () => applyOverrides({ ...emptySnapshot, v: v++ });

afterEach(reset);

describe("content registry", () => {
  it("every document's default passes its own shape check", () => {
    for (const doc of contentDocs) {
      expect(checkDocShape(doc.key, defaultContent(doc.key)), doc.key).toBeNull();
    }
  });

  it("applies an edit everywhere and restores the default", () => {
    const home = {
      ...(defaultContent("home") as typeof homeCopy),
      heroHeading: "Cleaner sites, happier teams",
    };
    applyOverrides(snap({ home }));
    expect(homeCopy.heroHeading).toBe("Cleaner sites, happier teams");
    expect(homeTitle).toBe("Cleaner sites, happier teams | ECFS");

    reset();
    expect(homeCopy.heroHeading).toMatch(/^Facility Management Services in/);
    expect(homeTitle).toMatch(/^Facility Management Services in .* \| ECFS$/);
  });

  it("edits a service page: card, detail list, long-form content and icon", () => {
    const key = "page:housekeeping-services";
    const value = defaultContent(key) as Record<string, unknown>;
    applyOverrides(
      snap({
        [key]: {
          ...value,
          name: "Housekeeping Plus",
          icon: "Bug",
          heading: "New heading",
          faqs: [{ question: "Q?", answer: "A." }],
        },
      }),
    );
    expect(services.find((s) => s.slug === "housekeeping-services")?.name).toBe(
      "Housekeeping Plus",
    );
    expect(findDetail("housekeeping-services")?.name).toBe("Housekeeping Plus");
    expect(pageContentFor("housekeeping-services")?.heading).toBe("New heading");
    expect(pageContentFor("housekeeping-services")?.faqs).toEqual([["Q?", "A."]]);

    reset();
    expect(findDetail("housekeeping-services")?.name).toBe("Housekeeping & Cleaning Services");
  });

  it("keeps fixed-length lists fixed and rejects unknown fields, icons and unsafe URLs", () => {
    const trustValue = defaultContent("home:trust") as object[];
    expect(checkDocShape("home:trust", trustValue.slice(1))).toMatch(/exactly 5/);
    expect(checkDocShape("home", { ...(defaultContent("home") as object), extra: "x" })).toMatch(
      /unexpected/,
    );
    expect(
      checkDocShape(
        "home:trust",
        trustValue.map((t) => ({ ...t, icon: "Nope" })),
      ),
    ).toMatch(/icon/);
    expect(
      checkDocShape("images", {
        ...(defaultContent("images") as object),
        atrium: { url: "javascript:alert(1)", alt: "" },
      }),
    ).toMatch(/https/);
    expect(trust).toHaveLength(5);
  });

  it("rebuilds the FAQ schema from edited FAQs", () => {
    applyOverrides(snap({ faqs: [{ question: "Only question?", answer: "Only answer." }] }));
    expect(faqSchema.mainEntity).toHaveLength(1);
  });

  it("swaps a site photo in place", () => {
    const images = defaultContent("images") as Record<string, { url: string; alt: string }>;
    applyOverrides(
      snap({
        images: { ...images, office: { url: "/uploads/0123456789abcdef.webp", alt: "Our office" } },
      }),
    );
    expect(photos.office.url).toBe("/uploads/0123456789abcdef.webp");
  });

  it("adds, drafts and deletes blog posts", () => {
    const first = blogPosts[0]!;
    const count = blogPosts.length;
    const entry = {
      slug: "new-guide",
      title: "A new guide",
      description: "d",
      topics: ["facility-management"],
      image: { url: "/uploads/0123456789abcdef.webp", alt: "x" },
      sections: [{ title: "S", text: "T" }],
      status: "published",
      publishedAt: "2026-11-29",
    };
    applyOverrides(
      snap(
        {},
        {
          "new-guide": entry,
          draft: { ...entry, slug: "draft", status: "draft" },
          [first.slug]: { slug: first.slug, deleted: true },
        },
      ),
    );
    expect(blogPosts[0]?.slug).toBe("new-guide");
    expect(findBlogPost("draft")).toBeUndefined();
    expect(findBlogPost(first.slug)).toBeUndefined();
    expect(retiredBlogSlugs.has(first.slug)).toBe(true);

    reset();
    expect(blogPosts).toHaveLength(count);
    expect(retiredBlogSlugs.has(first.slug)).toBe(false);
  });
});
