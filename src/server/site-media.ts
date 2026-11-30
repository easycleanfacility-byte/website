// "On the website" view of the media library: every image and video the site shows,
// where it appears, and one-click replace / restore for each.
import { contentDocs, defaultContent, findContentDoc } from "@/ecfs/content-registry";
import type { SiteMediaSlot, SiteMediaTarget } from "@/ecfs/admin/media-types";
import {
  ensureContentApplied,
  getBlogEntry,
  listBlogForAdmin,
  saveBlogEntry,
  saveDoc,
} from "./content-store.ts";

type Path = (string | number)[];
type Img = { url: string; alt: string };

const photoLabels: Record<string, string> = {
  atrium: "Atrium floor scrubbing",
  cleaning: "Lobby floor polishing",
  crew: "Housekeeping crew with equipment",
  exterior: "Grounds team outside a building",
  facade: "High-rise window cleaning",
  hero: "Home hero still",
  healthcare: "Washroom hygiene check",
  industrial: "Factory floor scrubbing",
  office: "Office pantry cleaning",
  retail: "Large atrium scrubbing",
  supervision: "Supervisor with housekeeping team",
  team: "Team group photo",
  training: "Staff training session",
  managingDirector: "Managing Director portrait",
  siteLogo: "Site logo",
  parallaxSky: "Parallax band: sky",
  parallaxBuilding: "Parallax band: building",
};

/** Places a site photo appears that aren't tied to a content document. */
const fixedUses: Record<string, { label: string; href: string }[]> = {
  hero: [{ label: "Home page hero (shown until the video plays)", href: "/" }],
  atrium: [{ label: "Link previews when the site is shared", href: "/" }],
  cleaning: [{ label: "Services page header", href: "/services" }],
  crew: [
    { label: "About page: Who we are", href: "/about" },
    { label: "Contact page header", href: "/contact" },
  ],
  team: [{ label: "About page header", href: "/about" }],
  training: [{ label: "Careers page", href: "/careers" }],
  supervision: [{ label: "Home page: Why ECFS", href: "/#why-ecfs" }],
  office: [{ label: "Industries page header", href: "/industries" }],
  managingDirector: [{ label: "About page: Managing Director", href: "/about#managing-director" }],
  siteLogo: [{ label: "Header on every page", href: "/" }],
  parallaxSky: [{ label: "Home page parallax band", href: "/" }],
  parallaxBuilding: [{ label: "Home page parallax band", href: "/" }],
};

const videoUses: Record<string, { label: string; href: string }[]> = {
  ambient: [
    { label: "Home page hero (background)", href: "/" },
    { label: "See our teams at work (large card)", href: "/#at-work" },
  ],
};
const showcaseUse = [{ label: "See our teams at work", href: "/#at-work" }];

function getAt(value: unknown, path: Path): unknown {
  return path.reduce<unknown>(
    (node, key) =>
      node && typeof node === "object" ? (node as Record<string, unknown>)[key] : undefined,
    value,
  );
}

const UNSAFE = new Set(["__proto__", "prototype", "constructor"]);

/** Sets a value only along an existing path (never creates keys). */
function setAt(value: unknown, path: Path, next: unknown) {
  if (!path.length || path.some((k) => UNSAFE.has(String(k)))) throw new Error("Invalid field.");
  const parent = getAt(value, path.slice(0, -1));
  const last = path[path.length - 1]!;
  if (!parent || typeof parent !== "object" || !Object.hasOwn(parent, last)) {
    throw new Error("Invalid field.");
  }
  (parent as Record<string | number, unknown>)[last] = next;
}

const isVideo = (url: string) => /\.(mp4|webm)(\?|$)/i.test(url);

export async function listSiteMedia(): Promise<SiteMediaSlot[]> {
  await ensureContentApplied();
  const slots: SiteMediaSlot[] = [];
  const images = findContentDoc("images")!.read() as Record<string, Img>;
  const imagesDefault = defaultContent("images") as Record<string, Img>;
  const sitePhotoUrls = new Set(Object.values(images).map((i) => i.url));

  // Pages and blog posts, to show where each photo is used.
  const pages = contentDocs
    .filter((d) => d.key.startsWith("page:"))
    .map((d) => ({ doc: d, value: d.read() as { image: Img } }));
  const posts = await listBlogForAdmin();
  const usesOf = (url: string) => [
    ...pages
      .filter((p) => p.value.image.url === url)
      .map((p) => ({ label: `${p.doc.label} page`, href: p.doc.path })),
    ...posts
      .filter((p) => p.image.url === url)
      .map((p) => ({
        label: `Blog: ${p.title}${p.status === "draft" ? " (draft)" : ""}`,
        href: `/blog/${p.slug}`,
      })),
  ];

  for (const [key, img] of Object.entries(images)) {
    slots.push({
      id: `images.${key}`,
      group: "Site photos",
      label: photoLabels[key] ?? key,
      kind: "image",
      url: img.url,
      alt: img.alt,
      edited: img.url !== imagesDefault[key]?.url || img.alt !== imagesDefault[key]?.alt,
      usedOn: [...(fixedUses[key] ?? []), ...usesOf(img.url)],
      target: { type: "doc", key: "images", urlPath: [key, "url"], altPath: [key, "alt"] },
      ...(key === "parallaxBuilding"
        ? { note: "Use a PNG or WebP with a transparent background." }
        : key === "parallaxSky"
          ? { note: "Decorative: no description needed." }
          : {}),
    });
  }

  const videos = findContentDoc("videos")!.read() as Record<
    string,
    { src: string; title: string; label: string }
  >;
  const videosDefault = defaultContent("videos") as Record<string, { src: string }>;
  for (const [key, clip] of Object.entries(videos)) {
    slots.push({
      id: `videos.${key}`,
      group: "Videos",
      label: clip.title,
      kind: "video",
      url: clip.src,
      alt: "",
      edited: clip.src !== videosDefault[key]?.src,
      usedOn: videoUses[key] ?? showcaseUse,
      target: { type: "doc", key: "videos", urlPath: [key, "src"] },
    });
  }

  for (const { doc, value } of pages) {
    if (sitePhotoUrls.has(value.image.url) || !value.image.url) continue;
    const base = defaultContent(doc.key) as { image: Img };
    slots.push({
      id: `${doc.key}.image`,
      group: "Page photos",
      label: doc.label,
      kind: "image",
      url: value.image.url,
      alt: value.image.alt,
      edited: value.image.url !== base.image.url,
      usedOn: [{ label: `${doc.label} page`, href: doc.path }],
      target: { type: "doc", key: doc.key, urlPath: ["image", "url"], altPath: ["image", "alt"] },
    });
  }

  for (const post of posts) {
    if (sitePhotoUrls.has(post.image.url) || !post.image.url) continue;
    slots.push({
      id: `blog.${post.slug}`,
      group: "Blog covers",
      label: post.title,
      kind: "image",
      url: post.image.url,
      alt: post.image.alt,
      edited: true,
      usedOn: [
        {
          label: `Blog: ${post.title}${post.status === "draft" ? " (draft)" : ""}`,
          href: `/blog/${post.slug}`,
        },
      ],
      target: { type: "blog", slug: post.slug },
    });
  }

  const logos = findContentDoc("logos")!.read() as { name: string; image: string; alt: string }[];
  const logosDefault = defaultContent("logos") as { image: string }[];
  logos.forEach((logo, i) => {
    slots.push({
      id: `logos.${i}`,
      group: "Client logos",
      label: logo.name,
      kind: "image",
      url: logo.image,
      alt: logo.alt,
      edited: logo.image !== logosDefault[i]?.image,
      usedOn: [{ label: "Home page: client logos strip", href: "/" }],
      target: { type: "doc", key: "logos", urlPath: [i, "image"], altPath: [i, "alt"] },
      ...(logo.image ? {} : { note: "Shown as a text badge until a logo image is added." }),
    });
  });

  return slots;
}

function checkKind(target: SiteMediaTarget, url: string) {
  const wantsVideo = target.type === "doc" && target.urlPath[target.urlPath.length - 1] === "src";
  if (url && wantsVideo !== isVideo(url)) {
    throw new Error(
      wantsVideo ? "Choose a video for this slot." : "Choose an image for this slot.",
    );
  }
}

/** Point one slot at a new file (an uploaded file's address). */
export async function replaceSiteMedia(
  target: SiteMediaTarget,
  url: string,
  alt: string | undefined,
  by: string,
) {
  checkKind(target, url);
  if (target.type === "blog") {
    const entry = await getBlogEntry(target.slug);
    if (!entry) throw new Error("That post no longer exists.");
    await saveBlogEntry(
      { ...entry, image: { url, alt: alt?.trim() || entry.image.alt } },
      by,
      target.slug,
    );
    return;
  }
  const doc = findContentDoc(target.key);
  if (!doc) throw new Error("Unknown content.");
  const value = doc.read();
  setAt(value, target.urlPath, url);
  if (target.altPath && alt !== undefined && alt.trim()) setAt(value, target.altPath, alt.trim());
  await saveDoc(target.key, value, by);
}

/** Put one slot back to its original file (and description). */
export async function restoreSiteMedia(target: SiteMediaTarget, by: string) {
  if (target.type === "blog") throw new Error("Change blog covers from the blog editor.");
  const doc = findContentDoc(target.key);
  const base = defaultContent(target.key);
  if (!doc || base === undefined) throw new Error("Unknown content.");
  const value = doc.read();
  setAt(value, target.urlPath, getAt(base, target.urlPath));
  if (target.altPath) setAt(value, target.altPath, getAt(base, target.altPath));
  await saveDoc(target.key, value, by);
}
