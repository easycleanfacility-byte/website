// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  adminLogin,
  authenticate,
  createRateLimiter,
  createSession,
  fingerprint,
  setBuiltInLoginForTests,
  userForSession,
  SESSION_DAYS,
} from "@/server/auth";
import { closeDb, Db, getDb, remoteDatabase } from "@/server/db";
import {
  enquiriesCsv,
  enquiryCounts,
  listEnquiries,
  saveEnquiry,
  updateEnquiry,
} from "@/server/enquiries";
import {
  blobUploadRules,
  deleteMedia,
  matchesSignature,
  saveUpload,
  storageMode,
  UploadError,
} from "@/server/media";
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

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "ecfs-test-"));
  process.env["DATA_DIR"] = dir;
  await closeDb();
});

afterAll(async () => {
  await closeDb();
  if (previous === undefined) delete process.env["DATA_DIR"];
  else process.env["DATA_DIR"] = previous;
  // Windows can hold the database file a moment after it closes; it's a temp folder either way.
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  } catch {
    /* left for the OS to clean up */
  }
});

const stream = (bytes: Buffer) =>
  Readable.toWeb(Readable.from([bytes])) as unknown as WebReadableStream<Uint8Array>;

describe("the admin login and sessions", () => {
  const saved = { email: process.env["ADMIN_EMAIL"], password: process.env["ADMIN_PASSWORD"] };
  const clearSettings = () => {
    delete process.env["ADMIN_EMAIL"];
    delete process.env["ADMIN_PASSWORD"];
  };
  let original: ReturnType<typeof adminLogin>;
  beforeAll(() => {
    original = adminLogin();
  });
  beforeEach(clearSettings);
  afterEach(() => {
    clearSettings();
    if (saved.email !== undefined) process.env["ADMIN_EMAIL"] = saved.email;
    if (saved.password !== undefined) process.env["ADMIN_PASSWORD"] = saved.password;
    if (original.kind === "built-in") setBuiltInLoginForTests(original);
  });

  it("ships a built-in login that stores no password, only a fingerprint", () => {
    const login = adminLogin();
    expect(login).toMatchObject({ kind: "built-in", email: "info@easycleanfacility.in" });
    expect(login).not.toHaveProperty("password");
  });

  it("checks the built-in login, with the email in any case", async () => {
    setBuiltInLoginForTests(
      await fingerprint("Owner@ECFS.test", "a-long-password", "00112233445566778899aabbccddeeff"),
    );
    expect(await authenticate(" owner@ecfs.TEST ", "a-long-password")).toMatchObject({
      email: "owner@ecfs.test",
    });
    expect(await authenticate("owner@ecfs.test", "wrong-password")).toBeNull();
    expect(await authenticate("nobody@ecfs.test", "a-long-password")).toBeNull();

    const now = Date.now();
    const session = await createSession("a-long-password", now);
    expect((await userForSession(session.id, now))?.email).toBe("owner@ecfs.test");
    expect(await userForSession(session.id, now + (SESSION_DAYS + 1) * 86_400_000)).toBeNull();
    expect(await userForSession(`${session.expiresAt}.${"0".repeat(64)}`, now)).toBeNull();
    // A new password signs out every device.
    setBuiltInLoginForTests(
      await fingerprint("owner@ecfs.test", "another-password", "ffeeddccbbaa99887766554433221100"),
    );
    expect(await userForSession(session.id, now)).toBeNull();
  });

  it("uses ADMIN_EMAIL / ADMIN_PASSWORD instead, when both are set", async () => {
    process.env["ADMIN_EMAIL"] = "Settings@ECFS.test";
    process.env["ADMIN_PASSWORD"] = "settings-password";
    expect(adminLogin()).toEqual({
      kind: "settings",
      email: "settings@ecfs.test",
      password: "settings-password",
    });
    expect(await authenticate("settings@ecfs.test", "settings-password")).not.toBeNull();
    expect(await authenticate("settings@ecfs.test", "SETTINGS-PASSWORD")).toBeNull();

    const now = Date.now();
    const session = await createSession("settings-password", now);
    expect((await userForSession(session.id, now))?.email).toBe("settings@ecfs.test");
    expect(await userForSession("not-a-session")).toBeNull();
    // A forged expiry is refused.
    const [, signature] = session.id.split(".");
    expect(await userForSession(`${session.expiresAt + 86_400_000}.${signature}`, now)).toBeNull();
    process.env["ADMIN_PASSWORD"] = "a-new-password";
    expect(await userForSession(session.id, now)).toBeNull();
  });

  it("rate-limits by key within a window", () => {
    const limiter = createRateLimiter(2, 1000);
    limiter.hit("ip", 0);
    limiter.hit("ip", 1);
    expect(limiter.blocked("ip", 2)).toBe(true);
    expect(limiter.blocked("ip", 1001)).toBe(false);
  });
});

describe("finding the hosted database", () => {
  const db = { url: "libsql://ecfs-team.turso.io", authToken: "token" };
  it("prefers TURSO_DATABASE_URL and TURSO_AUTH_TOKEN", () => {
    expect(
      remoteDatabase({
        TURSO_DATABASE_URL: db.url,
        TURSO_AUTH_TOKEN: db.authToken,
        STORAGE_URL: "libsql://other",
      }),
    ).toEqual(db);
  });
  it("finds the variables Vercel names after any prefix", () => {
    expect(remoteDatabase({ STORAGE_URL: db.url, STORAGE_AUTH_TOKEN: db.authToken })).toEqual(db);
    expect(remoteDatabase({ ECFS_DATABASE_URL: db.url, ECFS_AUTH_TOKEN: db.authToken })).toEqual(
      db,
    );
    expect(remoteDatabase({ TURSO_URL: db.url, TURSO_TOKEN: db.authToken })).toEqual(db);
  });
  it("ignores other URLs and uses the local file when there is no database", () => {
    expect(remoteDatabase({ BLOB_URL: "https://example.com", VERCEL_URL: "x.vercel.app" })).toBe(
      null,
    );
    expect(remoteDatabase({})).toBe(null);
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

  it("saves, filters, updates and exports enquiries", async () => {
    const id = await saveEnquiry(valid, "127.0.0.1");
    await saveEnquiry({ ...valid, name: "=HYPERLINK(1)", city: "Surat" }, null);
    expect(await listEnquiries()).toHaveLength(2);
    expect(await listEnquiries({ q: "surat" })).toHaveLength(1);
    await updateEnquiry(id, { status: "contacted", notes: "Called" });
    expect((await listEnquiries({ status: "contacted" }))[0]).toMatchObject({
      id,
      notes: "Called",
    });
    expect(await enquiryCounts()).toMatchObject({ new: 1, contacted: 1, total: 2 });
    // Formula-like cells are neutralised for spreadsheet apps.
    expect(enquiriesCsv(await listEnquiries())).toContain(`"'=HYPERLINK(1)"`);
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
    await saveDoc("images", { ...images, office: { url: item.url, alt: "Office" } }, "test");
    await expect(deleteMedia(item.id)).rejects.toThrow(/Site photos/);
    await resetDoc("images");
    await expect(deleteMedia(item.id)).resolves.toBeUndefined();
  });

  it("uses local disk when no Blob store is set, and limits what a Blob token allows", () => {
    expect(storageMode()).toBe("disk");
    expect(blobUploadRules("uploads/0123456789abcdef.mp4")).toMatchObject({
      allowedContentTypes: ["video/mp4"],
      maximumSizeInBytes: 150 * 1024 * 1024,
      addRandomSuffix: false,
    });
    expect(() => blobUploadRules("uploads/../secret.mp4")).toThrow(UploadError);
    expect(() => blobUploadRules("uploads/0123456789abcdef.svg")).toThrow(UploadError);
    expect(() => blobUploadRules("other/0123456789abcdef.png")).toThrow(UploadError);
  });
});

describe("content store", () => {
  it("saves, applies and resets a document", async () => {
    await ensureContentApplied();
    const home = { ...(defaultContent("home") as typeof homeCopy), heroButton: "Book a visit" };
    await saveDoc("home", home, "test");
    expect(homeCopy.heroButton).toBe("Book a visit");
    await expect(saveDoc("home", { ...home, extra: "x" }, "test")).rejects.toThrow(/unexpected/);
    await resetDoc("home");
    expect(homeCopy.heroButton).toBe("Get a free site assessment");
  });

  it("picks up an edit saved by another server instance", async () => {
    const db = await getDb();
    const home = { ...(defaultContent("home") as typeof homeCopy), heroButton: "Call us today" };
    // What another instance's saveDoc writes: the row plus the version bump.
    await db.transaction([
      {
        sql: "INSERT INTO content (key, data) VALUES ('doc:home', ?)",
        args: [JSON.stringify(home)],
      },
      "UPDATE content_version SET v = v + 1 WHERE id = 1",
    ]);
    vi.useFakeTimers({ now: Date.now() + 5000, toFake: ["Date"] });
    try {
      await ensureContentApplied();
    } finally {
      vi.useRealTimers();
    }
    expect(homeCopy.heroButton).toBe("Call us today");
    await resetDoc("home");
    expect(homeCopy.heroButton).toBe("Get a free site assessment");
  });

  it("keeps blog drafts off the site and the sitemap", async () => {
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
    await saveBlogEntry(entry, "test");
    expect(findBlogPost("draft-guide")).toBeUndefined();
    expect(sitemapXml()).not.toContain("draft-guide");
    expect((await listBlogForAdmin()).find((p) => p.slug === "draft-guide")?.status).toBe("draft");

    await saveBlogEntry({ ...entry, status: "published" }, "test", "draft-guide");
    expect(blogPosts[0]?.slug).toBe("draft-guide");
    expect(sitemapXml()).toContain("draft-guide");

    await deleteBlogEntry("draft-guide", "test");
    expect(findBlogPost("draft-guide")).toBeUndefined();
  });
});

describe("enquiry email notifications", () => {
  const enquiry = {
    name: "Ravi <b>K.</b>",
    phone: "+91 98765 43210",
    email: "ravi@example.com",
    service: "Housekeeping\r\nBcc: attacker@example.com",
    city: "Surat",
    message: "Need daily cleaning\nfor 2 floors.",
  };

  it("builds a safe message: escaped HTML and single-line subject", async () => {
    const { enquiryEmail } = await import("@/server/notify");
    const mail = enquiryEmail(enquiry);
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.subject).toMatch(/^New enquiry: Ravi <b>K\.<\/b> – Housekeeping Bcc/);
    expect(mail.html).toContain("Ravi &#60;b&#62;K.&#60;/b&#62;");
    expect(mail.html).not.toContain("<b>K.</b>");
    expect(mail.text).toContain("Phone: +91 98765 43210");
    expect(mail.text).toContain("/admin/enquiries");
  });

  it("sends to the ECFS inbox with reply-to the customer, and records the outcome", async () => {
    const nodemailer = (await import("nodemailer")).default;
    const { notifyNewEnquiry, setTestTransport } = await import("@/server/notify");
    const sent: { envelope: { to: string[] }; message: string }[] = [];
    const transport = nodemailer.createTransport({ jsonTransport: true });
    const original = transport.sendMail.bind(transport);
    transport.sendMail = (async (mail: Parameters<typeof original>[0]) => {
      const info = await original(mail);
      sent.push(info as unknown as (typeof sent)[number]);
      return info;
    }) as typeof transport.sendMail;
    setTestTransport(transport);
    try {
      const id = await saveEnquiry(enquiry, null);
      expect(await notifyNewEnquiry(id, enquiry)).toBe("sent");
      const message = JSON.parse(sent[0]!.message) as {
        to: { address: string }[];
        replyTo: { address: string }[];
      };
      const { emailSettings } = await import("@/server/notify");
      expect(message.to[0]?.address).toBe(emailSettings().to[0]);
      expect(message.replyTo[0]?.address).toBe("ravi@example.com");
      expect((await listEnquiries()).find((e) => e.id === id)?.email_status).toBe("sent");
    } finally {
      setTestTransport(null);
    }
  });

  it("records 'off' when email isn't configured, without throwing", async () => {
    const { notifyNewEnquiry } = await import("@/server/notify");
    const saved = process.env["SMTP_HOST"];
    process.env["SMTP_HOST"] = "";
    try {
      const id = await saveEnquiry({ ...enquiry, email: "" }, null);
      expect(await notifyNewEnquiry(id, { ...enquiry, email: "" })).toBe("off");
      expect((await listEnquiries()).find((e) => e.id === id)?.email_status).toBe("off");
    } finally {
      if (saved === undefined) delete process.env["SMTP_HOST"];
      else process.env["SMTP_HOST"] = saved;
    }
  });
});

describe("site media (On the website)", () => {
  it("lists every image and video slot with where it is used", async () => {
    const { listSiteMedia } = await import("@/server/site-media");
    const slots = await listSiteMedia();
    const groups = new Set(slots.map((s) => s.group));
    expect(groups).toEqual(new Set(["Site photos", "Videos", "Client logos"]));
    const hero = slots.find((s) => s.id === "images.hero")!;
    expect(hero.usedOn.map((u) => u.label)).toContain(
      "Home page hero (shown until the video plays)",
    );
    const office = slots.find((s) => s.id === "images.office")!;
    expect(office.usedOn.some((u) => u.label.startsWith("Blog:"))).toBe(true);
    expect(slots.filter((s) => s.group === "Videos")).toHaveLength(9);
    expect(slots.find((s) => s.id === "images.siteLogo")?.url).toBe("/ecfs-logo.webp");
  });

  it("replaces and restores one slot, and checks the file type", async () => {
    const { listSiteMedia, replaceSiteMedia, restoreSiteMedia } =
      await import("@/server/site-media");
    const { photos, parallaxLayers } = await import("@/ecfs/imagery");
    const { clips } = await import("@/ecfs/videos");
    const { clientLogos } = await import("@/ecfs/testimonials.ts");
    const original = photos.office.url;
    const target = {
      type: "doc" as const,
      key: "images",
      urlPath: ["office", "url"],
      altPath: ["office", "alt"],
    };

    await replaceSiteMedia(
      target,
      "/uploads/0123456789abcdef.webp",
      "Our Ahmedabad office",
      "test",
    );
    expect(photos.office).toEqual({
      url: "/uploads/0123456789abcdef.webp",
      alt: "Our Ahmedabad office",
    });
    expect((await listSiteMedia()).find((s) => s.id === "images.office")?.edited).toBe(true);
    await restoreSiteMedia(target, "test");
    expect(photos.office.url).toBe(original);

    const video = { type: "doc" as const, key: "videos", urlPath: ["floor", "src"] };
    await expect(
      replaceSiteMedia(video, "/uploads/0123456789abcdef.webp", undefined, "test"),
    ).rejects.toThrow(/video/);
    await replaceSiteMedia(video, "/uploads/0123456789abcdef.mp4", undefined, "test");
    expect(clips.floor.src).toBe("/uploads/0123456789abcdef.mp4");
    await restoreSiteMedia(video, "test");

    await replaceSiteMedia(
      { type: "doc", key: "images", urlPath: ["parallaxSky", "url"] },
      "/uploads/0123456789abcdef.png",
      undefined,
      "test",
    );
    expect(parallaxLayers.sky).toBe("/uploads/0123456789abcdef.png");
    await restoreSiteMedia({ type: "doc", key: "images", urlPath: ["parallaxSky", "url"] }, "test");

    const logo = { type: "doc" as const, key: "logos", urlPath: [0, "image"], altPath: [0, "alt"] };
    await replaceSiteMedia(logo, "/uploads/0123456789abcdef.png", "Logo", "test");
    expect(clientLogos[0]).toMatchObject({ image: "/uploads/0123456789abcdef.png", alt: "Logo" });
    await restoreSiteMedia(logo, "test");
    expect(clientLogos[0]?.image).toBeUndefined();

    await expect(
      replaceSiteMedia(
        { type: "doc", key: "images", urlPath: ["__proto__", "url"] },
        "/x.png",
        undefined,
        "test",
      ),
    ).rejects.toThrow(/Invalid field/);
    await expect(
      replaceSiteMedia(
        { type: "doc", key: "images", urlPath: ["office", "nope"] },
        "/x.png",
        undefined,
        "test",
      ),
    ).rejects.toThrow(/Invalid field/);
  });
});

describe("database upgrades", () => {
  it("upgrades a database made by the earlier node:sqlite version in place", async () => {
    const { DatabaseSync } = await import("node:sqlite");
    const { createClient } = await import("@libsql/client");
    const { migrate } = await import("@/server/db");
    const file = join(dir, "legacy.db");
    // The earlier code's schema at version 2 (it tracked versions in PRAGMA user_version).
    const legacy = new DatabaseSync(file);
    legacy.exec(`
      CREATE TABLE admin_users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
      CREATE TABLE content (key TEXT PRIMARY KEY, data TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now')), updated_by TEXT);
      CREATE TABLE media (id INTEGER PRIMARY KEY, file TEXT NOT NULL UNIQUE,
        original_name TEXT NOT NULL, kind TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL,
        alt TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')));
      INSERT INTO admin_users (email, password_hash) VALUES ('kept@ecfs.test', 'x');
      PRAGMA user_version = 2;
    `);
    legacy.close();
    const client = createClient({ url: `file:${file}` });
    try {
      await migrate(client);
      await migrate(client); // a second run changes nothing
      const db = new Db(client);
      expect(await db.get("SELECT version FROM schema_version")).toEqual({ version: 3 });
      expect(await db.get("SELECT email FROM admin_users")).toEqual({ email: "kept@ecfs.test" });
      expect(await db.get("SELECT v FROM content_version")).toEqual({ v: 0 });
      await db.run(
        "INSERT INTO media (file, url, original_name, kind, mime, size) VALUES ('a', 'b', 'c', 'image', 'image/png', 1)",
      );
    } finally {
      client.close();
    }
  });
});
