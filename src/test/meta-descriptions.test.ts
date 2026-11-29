import { describe, expect, it } from "vitest";

import { blogPosts } from "@/ecfs/blog";
import { metaDescriptions } from "@/ecfs/meta-descriptions";
import { findDetail } from "@/ecfs/pages";
import { homeDesc } from "@/ecfs/seo";
import { sitePages } from "@/ecfs/site-pages";

const snippet = (text: string) => {
  expect(text.length).toBeGreaterThanOrEqual(120);
  expect(text.length).toBeLessThanOrEqual(160);
};

describe("Search descriptions", () => {
  it("only describe pages that exist", () => {
    for (const slug of Object.keys(metaDescriptions)) expect(findDetail(slug)).toBeDefined();
  });

  it.each(Object.entries(metaDescriptions))("keeps /%s at a full snippet length", (_slug, text) =>
    snippet(text),
  );

  it("gives the home page, site pages and articles full-length descriptions", () => {
    snippet(homeDesc);
    for (const page of Object.values(sitePages)) snippet(page.description);
    for (const post of blogPosts) snippet(post.description);
  });
});
