import { describe, expect, it } from "vitest";

import { googleRating, testimonials } from "@/ecfs/testimonials";

describe("Testimonials", () => {
  it("are five-star reviews, credited by first name and last initial", () => {
    expect(testimonials.length).toBeGreaterThanOrEqual(3);
    for (const t of testimonials) {
      expect(t.name).not.toMatch(/demo|sample|placeholder/i);
      expect(t.name).toMatch(/^\S+ [A-Z]\.$/);
      expect(t.quote.length).toBeGreaterThan(40);
      expect(t.rating).toBe(5);
    }
  });

  it("links the rating summary to the Google listing", () => {
    expect(googleRating.rating).toBeGreaterThan(0);
    expect(googleRating.rating).toBeLessThanOrEqual(5);
    expect(googleRating.url).toMatch(/^https:\/\/maps\.google\.com\/\?cid=\d+$/);
  });

  it("has a Google rating checked within the last six months", () => {
    const checked = new Date(`${googleRating.checkedOn}T00:00:00Z`);
    expect(Number.isNaN(checked.getTime())).toBe(false);
    const ageDays = (Date.now() - checked.getTime()) / 86_400_000;
    // Failing here means the 4.8 / 222 figures may no longer match Google:
    // re-check the profile and update rating, count, asOf and checkedOn together.
    expect(ageDays).toBeLessThan(183);
  });
});
