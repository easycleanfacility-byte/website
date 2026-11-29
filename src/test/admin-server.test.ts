// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  authenticate,
  createAdmin,
  createRateLimiter,
  createSession,
  deleteAdmin,
  hashPassword,
  setAdminPassword,
  userForSession,
  verifyPassword,
  SESSION_DAYS,
} from "@/server/auth";
import { closeDb } from "@/server/db";
import {
  enquiriesCsv,
  enquiryCounts,
  listEnquiries,
  saveEnquiry,
  updateEnquiry,
} from "@/server/enquiries";
import { deleteMedia, matchesSignature, saveUpload, UploadError } from "@/server/media";
import {
  deleteBlogEntry,
  ensureContentApplied,
  listBlogForAdmin,
  resetDoc,
  saveBlogEntry,
  saveDoc,
} from "@/server/content-store";
import { defaultContent } from "@/ecfs/content-registry";
import { homeCopy } from "@/ecfs/content";
import { enquiryInput } from "@/ecfs/enquiry";
import { blogPosts, findBlogPost } from "@/ecfs/blog";
import { sitemapXml } from "@/routes/sitemap[.]xml";

let dir: string;
const previous = process.env["DATA_DIR"];

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "ecfs-test-"));
  process.env["DATA_DIR"] = dir;
  closeDb();
});

afterAll(() => {
  closeDb();
  if (previous === undefined) delete process.env["DATA_DIR"];
  else process.env["DATA_DIR"] = previous;
  rmSync(dir, { recursive: true, force: true });
});

const stream = (bytes: Buffer) =>
  Readable.toWeb(Readable.from([bytes])) as unknown as WebReadableStream<Uint8Array>;

describe("admin accounts and sessions", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash).toMatch(/^scrypt\$/);
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });

  it("creates admins, signs in case-insensitively and refuses short passwords", async () => {
    await expect(createAdmin("a@ecfs.test", "short")).rejects.toThrow(/at least 10/);
    const id = await createAdmin("Owner@ECFS.test", "a-long-password");
    expect(await authenticate("owner@ecfs.test", "a-long-password")).toMatchObject({ id });
    expect(await authenticate("owner@ecfs.test", "wrong-password")).toBeNull();
    expect(await authenticate("nobody@ecfs.test", "a-long-password")).toBeNull();
  });

  it("expires sessions and ends them on password change", async () => {
    const id = (await authenticate("owner@ecfs.test", "a-long-password"))!.id;
    const now = Date.now();
    const session = createSession(id, now);
    expect(userForSession(session.id, now)?.id).toBe(id);
    expect(userForSession(session.id, now + (SESSION_DAYS + 1) * 86_400_000)).toBeNull();
    expect(userForSession("not-a-session")).toBeNull();
    await setAdminPassword(id, "another-long-password");
    expect(userForSession(session.id)).toBeNull();
  });

  it("never removes the last admin", () => {
    const id = 1;
    expect(() => deleteAdmin(id)).toThrow(/last admin/);
  });

  it("rate-limits by key within a window", () => {
    const limiter = createRateLimiter(2, 1000);
    limiter.hit("ip", 0);
    limiter.hit("ip", 1);
    expect(limiter.blocked("ip", 2)).toBe(true);
    expect(limiter.blocked("ip", 1001)).toBe(false);
  });
});

describe("enquiries", () => {
  const valid = {
    name: "Asha P.",
    phone: "+91 98765 43210",
    email: "",
    service: "Pest Control",
    city: "Ahmedabad",
    message: "Monthly pest control for a 3-floor office.",
  };

  it("validates contact form input", () => {
    expect(enquiryInput.safeParse(valid).success).toBe(true);
    expect(enquiryInput.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
    expect(enquiryInput.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(enquiryInput.safeParse({ ...valid, name: "  " }).success).toBe(false);
  });

  it("saves, filters, updates and exports enquiries", () => {
    const id = saveEnquiry(valid, "127.0.0.1");
    saveEnquiry({ ...valid, name: "=HYPERLINK(1)", city: "Surat" }, null);
    expect(listEnquiries()).toHaveLength(2);
    expect(listEnquiries({ q: "surat" })).toHaveLength(1);
    updateEnquiry(id, { status: "contacted", notes: "Called" });
    expect(listEnquiries({ status: "contacted" })[0]).toMatchObject({ id, notes: "Called" });
    expect(enquiryCounts()).toMatchObject({ new: 1, contacted: 1, total: 2 });
    // Formula-like cells are neutralised for spreadsheet apps.
    expect(enquiriesCsv(listEnquiries())).toContain(`"'=HYPERLINK(1)"`);
  });
});

describe("uploads", () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0, 0, 0, 0]);

  it("checks file signatures", () => {
    expect(matchesSignature("png", png)).toBe(true);
    expect(matchesSignature("jpg", png)).toBe(false);
    expect(matchesSignature("svg", png)).toBe(false);
  });

  it("stores valid files and refuses wrong types, fakes and oversize files", async () => {
    const item = await saveUpload("logo.png", stream(png));
    expect(item.url).toMatch(/^\/uploads\/[0-9a-f]{16}\.png$/);
    await expect(saveUpload("x.svg", stream(png))).rejects.toBeInstanceOf(UploadError);
    await expect(saveUpload("x.jpg", stream(png))).rejects.toThrow(/valid \.jpg/);
    await expect(saveUpload("big.png", stream(Buffer.alloc(9 * 1024 * 1024)))).rejects.toThrow(
      /too large/,
    );
  });

  it("won't delete a file that content still uses", async () => {
    const item = await saveUpload("cover.png", stream(png));
    const images = defaultContent("images") as Record<string, { url: string; alt: string }>;
    saveDoc("images", { ...images, office: { url: item.url, alt: "Office" } }, "test");
    await expect(deleteMedia(item.id)).rejects.toThrow(/Site photos/);
    resetDoc("images");
    await expect(deleteMedia(item.id)).resolves.toBeUndefined();
  });
});

describe("content store", () => {
  it("saves, applies and resets a document", () => {
    ensureContentApplied();
    const home = { ...(defaultContent("home") as typeof homeCopy), heroButton: "Book a visit" };
    saveDoc("home", home, "test");
    expect(homeCopy.heroButton).toBe("Book a visit");
    expect(() => saveDoc("home", { ...home, extra: "x" }, "test")).toThrow(/unexpected/);
    resetDoc("home");
    expect(homeCopy.heroButton).toBe("Get a free site assessment");
  });

  it("keeps blog drafts off the site and the sitemap", () => {
    const entry = {
      slug: "draft-guide",
      title: "Draft guide",
      description: "Not ready yet, still being written by the team.",
      topics: ["facility-management" as const],
      image: { url: "/uploads/0123456789abcdef.png", alt: "x" },
      sections: [{ title: "S", text: "T" }],
      status: "draft" as const,
      publishedAt: "2026-11-29",
    };
    saveBlogEntry(entry, "test");
    expect(findBlogPost("draft-guide")).toBeUndefined();
    expect(sitemapXml()).not.toContain("draft-guide");
    expect(listBlogForAdmin().find((p) => p.slug === "draft-guide")?.status).toBe("draft");

    saveBlogEntry({ ...entry, status: "published" }, "test", "draft-guide");
    expect(blogPosts[0]?.slug).toBe("draft-guide");
    expect(sitemapXml()).toContain("draft-guide");

    deleteBlogEntry("draft-guide", "test");
    expect(findBlogPost("draft-guide")).toBeUndefined();
  });
});
