/**
 * Editable content: the bridge between the admin panel and the site's content modules.
 *
 * The TypeScript modules (content.ts, page-content/*, blog.ts, imagery.ts, videos.ts,
 * testimonials.ts) stay the single source of the *default* content. Admin edits are stored
 * as overrides (src/server/content-store.ts) and applied here *in place* to those same
 * module objects, so every page, structured-data block, sitemap and llms.txt keeps reading
 * one shared copy and nothing drifts.
 *
 * - Server: overrides are applied on each request (start.ts middleware) when they changed.
 * - Browser: the router dehydrates the applied snapshot and hydrate() applies it before
 *   the first render, so SSR and hydration always see identical content.
 */
import { blogPosts, retiredBlogSlugs, type BlogPost, type BlogTopic } from "./blog";
import {
  areas,
  differentiators,
  faqs,
  homeCopy,
  industries,
  process,
  secondary,
  services,
  trust,
} from "./content";
import { iconFromName, iconNameOf, isIconName, type IconName } from "./icons";
import {
  brand,
  imageFor,
  parallaxLayers,
  photos,
  portraits,
  setFeaturePhoto,
  type FacilityImage,
} from "./imagery";
import { metaDescriptions } from "./meta-descriptions";
import { quickAnswers } from "./page-content/answers";
import { directoryContent } from "./page-content/directories";
import { pageContentFor, type PageContent } from "./page-content";
import { rebuildDetails } from "./pages";
import { rebuildSeo } from "./seo";
import { clientLogos, testimonials } from "./testimonials.ts";
import { clips } from "./videos";

// ---------------------------------------------------------------- documents

export type ContentGroup = "Home page" | "Services" | "Industries" | "Service areas" | "Site-wide";

type QA = { question: string; answer: string };
type Image = { url: string; alt: string };

export type ContentDoc = {
  key: string;
  group: ContentGroup;
  label: string;
  /** Public page that shows this content, for the editor's "View on site" link. */
  path: string;
  /** Dotted paths (with [] for array items) of lists whose length must not change. */
  fixedLength?: readonly string[];
  /** Field paths whose default text was built from other values (phone, years…). */
  read: () => unknown;
  write: (value: never) => void;
};

const clone = <T>(value: T): T => structuredClone(value);
const replaceAll = <T>(target: readonly T[], items: T[]) =>
  (target as T[]).splice(0, target.length, ...items);
const toQA = (list: readonly (readonly [string, string])[]): QA[] =>
  list.map(([question, answer]) => ({ question, answer }));
const fromQA = (list: QA[]) => list.map(({ question, answer }) => [question, answer] as const);
const image = (img: FacilityImage | undefined): Image => ({
  url: img?.url ?? "",
  alt: img?.alt ?? "",
});

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/** Detail-page document: card text + long-form page content + search snippet + photo. */
function pageDoc(
  group: Exclude<ContentGroup, "Home page" | "Site-wide">,
  card: {
    slug: string;
    name: string;
    text: string;
    short?: string;
    category?: string;
    icon?: unknown;
  },
  kind: string,
): ContentDoc {
  const slug = card.slug;
  const page = pageContentFor(slug);
  const defaultImage = image(imageFor(slug, kind));
  const read = () => ({
    name: card.name,
    ...(card.short !== undefined && { short: card.short }),
    ...(card.category !== undefined && { category: card.category }),
    ...(card.icon !== undefined && { icon: iconNameOf(card.icon) }),
    text: card.text,
    metaDescription: metaDescriptions[slug] ?? "",
    ...(quickAnswers[slug] && { quickAnswer: { ...quickAnswers[slug] } }),
    ...(page && {
      heading: page.heading,
      overview: [...page.overview],
      included: [...page.included],
      faqs: toQA(page.faqs),
    }),
    image: image(imageFor(slug, kind)),
  });
  type Value = ReturnType<typeof read>;
  return {
    key: `page:${slug}`,
    group,
    label: group === "Service areas" ? `Facility Management in ${card.name}` : card.name,
    path: `/${slug}`,
    read,
    write: (v: Value) => {
      const target = card as Mutable<typeof card>;
      target.name = v.name;
      target.text = v.text;
      if ("short" in v) target.short = v.short;
      if ("category" in v) target.category = v.category;
      if ("icon" in v) target.icon = iconFromName(v.icon);
      const meta = metaDescriptions as Record<string, string>;
      if (v.metaDescription) meta[slug] = v.metaDescription;
      else delete meta[slug];
      if ("quickAnswer" in v && v.quickAnswer) quickAnswers[slug] = { ...v.quickAnswer };
      if (page && v.heading !== undefined && v.overview && v.included && v.faqs) {
        Object.assign(page as Mutable<PageContent>, {
          heading: v.heading,
          overview: [...v.overview],
          included: [...v.included],
          faqs: fromQA(v.faqs),
        });
      }
      const same = v.image.url === defaultImage.url && v.image.alt === defaultImage.alt;
      setFeaturePhoto(slug, same || !v.image.url ? undefined : { ...v.image });
    },
  };
}

function directoryDoc(key: keyof typeof directoryContent, label: string, path: string): ContentDoc {
  const target = directoryContent[key];
  const read = () => ({
    heading: target.heading,
    overview: [...target.overview],
    faqs: toQA(target.faqs),
  });
  return {
    key: `directory:${key}`,
    group: "Site-wide",
    label,
    path,
    read,
    write: (v: ReturnType<typeof read>) => {
      Object.assign(target, {
        heading: v.heading,
        overview: [...v.overview],
        faqs: fromQA(v.faqs),
      });
    },
  };
}

export const contentDocs: ContentDoc[] = [
  {
    key: "home",
    group: "Home page",
    label: "Hero and section headings",
    path: "/",
    read: () => ({ ...homeCopy }),
    write: (v: typeof homeCopy) => void Object.assign(homeCopy, v),
  },
  {
    key: "home:trust",
    group: "Home page",
    label: "Hero highlights (5 boxes)",
    path: "/",
    fixedLength: [""],
    read: () => trust.map(({ icon, top, low }) => ({ icon: iconNameOf(icon), top, low })),
    write: (v: { icon: IconName; top: string; low: string }[]) =>
      replaceAll(
        trust,
        v.map((t) => ({ icon: iconFromName(t.icon), top: t.top, low: t.low })),
      ),
  },
  {
    key: "home:why",
    group: "Home page",
    label: "Why ECFS (reasons)",
    path: "/#why-ecfs",
    read: () =>
      differentiators.map(([icon, title, text]) => ({ icon: iconNameOf(icon), title, text })),
    write: (v: { icon: IconName; title: string; text: string }[]) =>
      replaceAll(
        differentiators as unknown as unknown[],
        v.map((d) => [iconFromName(d.icon), d.title, d.text] as const),
      ),
  },
  {
    key: "home:process",
    group: "Home page",
    label: "How we work (5 steps)",
    path: "/#process",
    fixedLength: [""],
    read: () => process.map(([title, text]) => ({ title, text })),
    write: (v: { title: string; text: string }[]) =>
      replaceAll(
        process,
        v.map((p) => [p.title, p.text]),
      ),
  },
  {
    key: "faqs",
    group: "Home page",
    label: "Frequently asked questions",
    path: "/faq",
    read: () => toQA(faqs as unknown as [string, string][]),
    write: (v: QA[]) => replaceAll(faqs as unknown as unknown[], fromQA(v) as unknown[]),
  },
  {
    key: "testimonials",
    group: "Home page",
    label: "Client reviews",
    path: "/#testimonials",
    read: () => testimonials.map(({ quote, name, context }) => ({ quote, name, context })),
    write: (v: { quote: string; name: string; context: string }[]) =>
      replaceAll(
        testimonials,
        v.map((t) => ({ ...t, rating: 5 as const })),
      ),
  },
  {
    key: "logos",
    group: "Home page",
    label: "Client logos",
    path: "/",
    read: () =>
      clientLogos.map((l) => ({
        name: l.name,
        image: l.image ?? "",
        alt: l.alt ?? "",
        mono: !!l.mono,
      })),
    write: (v: { name: string; image: string; alt: string; mono: boolean }[]) =>
      replaceAll(
        clientLogos,
        v.map((l) => ({
          name: l.name,
          ...(l.image ? { image: l.image } : {}),
          ...(l.alt ? { alt: l.alt } : {}),
          ...(l.mono ? { mono: true } : {}),
        })),
      ),
  },
  {
    key: "images",
    group: "Site-wide",
    label: "Site photos",
    path: "/",
    read: () => ({
      ...Object.fromEntries(Object.entries(photos).map(([k, img]) => [k, image(img)])),
      managingDirector: image(portraits.managingDirector),
      siteLogo: image(brand.logo),
      parallaxSky: { url: parallaxLayers.sky, alt: "" },
      parallaxBuilding: image(parallaxLayers.building),
    }),
    write: (v: Record<string, Image>) => {
      for (const [k, img] of Object.entries(photos)) {
        const next = v[k];
        if (next) Object.assign(img, next);
      }
      if (v["managingDirector"]) Object.assign(portraits.managingDirector, v["managingDirector"]);
      if (v["siteLogo"]) Object.assign(brand.logo, v["siteLogo"]);
      if (v["parallaxSky"]) parallaxLayers.sky = v["parallaxSky"].url;
      if (v["parallaxBuilding"]) Object.assign(parallaxLayers.building, v["parallaxBuilding"]);
    },
  },
  {
    key: "videos",
    group: "Site-wide",
    label: "Videos",
    path: "/#at-work",
    read: () => clone(clips),
    write: (v: typeof clips) => {
      for (const [k, clip] of Object.entries(clips)) {
        const next = v[k as keyof typeof clips];
        if (next) Object.assign(clip, next);
      }
    },
  },
  directoryDoc("services", "Services page: buying guide", "/services"),
  directoryDoc("industries", "Industries page: guide", "/industries"),
  directoryDoc("service-areas", "Services page: coverage", "/services#coverage"),
  ...services.map((s) => pageDoc("Services", s, "Services")),
  ...secondary.map((s) => pageDoc("Services", s, "Services")),
  ...industries.map((s) => pageDoc("Industries", s, "Industries")),
  ...areas.map((s) => pageDoc("Service areas", s, "Service Areas")),
];

const docsByKey = new Map(contentDocs.map((doc) => [doc.key, doc]));
export const findContentDoc = (key: string) => docsByKey.get(key);

/** Defaults captured once, before any override is applied. */
const defaults = new Map(contentDocs.map((doc) => [doc.key, clone(doc.read())]));
export const defaultContent = (key: string) => {
  const value = defaults.get(key);
  return value === undefined ? undefined : clone(value);
};

// ---------------------------------------------------------------- blog

export const blogStatuses = ["published", "draft"] as const;
export type BlogStatus = (typeof blogStatuses)[number];

/** A blog post as stored by the admin panel (new posts and edits to built-in posts). */
export type BlogEntry = {
  slug: string;
  title: string;
  description: string;
  topics: BlogTopic[];
  image: Image;
  sections: { title: string; text?: string; checklist?: string[] }[];
  status: BlogStatus;
  /** ISO date; newest admin posts are listed first. */
  publishedAt: string;
};
export type BlogOverride = BlogEntry | { slug: string; deleted: true };

const defaultPosts = blogPosts.map((post) => ({ ...post }));
const defaultRetired = new Set(retiredBlogSlugs);
export const isDefaultPost = (slug: string) => defaultPosts.some((p) => p.slug === slug);

export function toBlogPost(entry: BlogEntry, legacyUrl?: true): BlogPost {
  const [first, ...rest] = entry.topics;
  return {
    slug: entry.slug,
    title: entry.title,
    description: entry.description,
    topics: [first ?? "facility-management", ...rest],
    image: { ...entry.image },
    sections: entry.sections.map((s) => ({
      title: s.title,
      ...(s.text ? { text: s.text } : {}),
      ...(s.checklist?.length ? { checklist: [...s.checklist] } : {}),
    })),
    ...(legacyUrl ? { legacyUrl } : {}),
  };
}

/** Built-in post as an editable entry (published, with its current image). */
export function blogEntryFromPost(post: BlogPost): BlogEntry {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    topics: [...post.topics],
    image: image(post.image),
    sections: post.sections.map((s) => ({
      title: s.title,
      ...(s.text ? { text: s.text } : {}),
      ...(s.checklist ? { checklist: [...s.checklist] } : {}),
    })),
    status: "published",
    publishedAt: "2025-01-01",
  };
}

export const defaultBlogEntry = (slug: string) => {
  const post = defaultPosts.find((p) => p.slug === slug);
  return post ? blogEntryFromPost(post) : undefined;
};

function applyBlog(overrides: Record<string, BlogOverride>) {
  const retired = retiredBlogSlugs as Set<string>;
  retired.clear();
  for (const slug of defaultRetired) retired.add(slug);

  const builtIn: BlogPost[] = [];
  for (const post of defaultPosts) {
    const override = overrides[post.slug];
    if (!override) builtIn.push({ ...post });
    else if ("deleted" in override) retired.add(post.slug);
    else if (override.status === "published") builtIn.push(toBlogPost(override, post.legacyUrl));
    // A built-in post switched to draft is hidden but keeps its address reserved.
  }
  const added = Object.values(overrides)
    .filter((o): o is BlogEntry => !("deleted" in o) && !isDefaultPost(o.slug))
    .filter((o) => o.status === "published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((entry) => toBlogPost(entry));
  replaceAll(blogPosts, [...added, ...builtIn]);
}

// ---------------------------------------------------------------- snapshot

export type ContentSnapshot = {
  /** Changes whenever the stored overrides change; 0 means "defaults only". */
  v: number;
  docs: Record<string, unknown>;
  blog: Record<string, BlogOverride>;
};

export const emptySnapshot: ContentSnapshot = { v: 0, docs: {}, blog: {} };
let applied: ContentSnapshot = emptySnapshot;

/** The snapshot currently applied in this runtime. */
export const appliedSnapshot = () => applied;

/**
 * What the browser receives: the applied snapshot without draft posts, so unpublished
 * writing never appears in public page source. Drafts don't render, so the result is
 * identical.
 */
export function publicSnapshot(): ContentSnapshot {
  const blog: Record<string, BlogOverride> = {};
  for (const [slug, o] of Object.entries(applied.blog)) {
    if ("deleted" in o || o.status !== "draft") blog[slug] = o;
    // A built-in post set to draft must stay hidden in the browser too: send a blank stand-in.
    else if (isDefaultPost(slug)) {
      blog[slug] = { ...o, title: "", description: "", sections: [], image: { url: "", alt: "" } };
    }
  }
  return { ...applied, blog };
}

/** Reset every editable document to its default, then apply the snapshot's overrides. */
export function applyOverrides(snapshot: ContentSnapshot = emptySnapshot) {
  if (snapshot.v === applied.v) return;
  for (const doc of contentDocs) {
    const value = Object.hasOwn(snapshot.docs, doc.key)
      ? snapshot.docs[doc.key]
      : defaults.get(doc.key);
    (doc.write as (v: unknown) => void)(clone(value));
  }
  applyBlog(snapshot.blog);
  rebuildDetails();
  rebuildSeo();
  applied = snapshot;
}

// ---------------------------------------------------------------- validation

/**
 * Checks an edited document has exactly the shape of its default: same keys, strings where
 * the default has strings, lists of the same item shape. Returns a problem or null.
 */
export function checkDocShape(key: string, value: unknown): string | null {
  const doc = findContentDoc(key);
  const base = defaults.get(key);
  if (!doc || base === undefined) return "Unknown content.";
  return conforms(base, value, "", new Set(doc.fixedLength ?? []));
}

const MAX_TEXT = 20_000;

function conforms(base: unknown, value: unknown, path: string, fixed: Set<string>): string | null {
  const where = path || "content";
  if (typeof base === "string") {
    if (typeof value !== "string") return `${where} must be text.`;
    if (value.length > MAX_TEXT) return `${where} is too long.`;
    if (/(^|\.)icon$/.test(path) && !isIconName(value)) return `${where} is not a known icon.`;
    if (/(^|\.)(url|src|image)$/.test(path) && value && !/^(\/(?!\/)|https:\/\/)/.test(value)) {
      return `${where} must be a site path or an https:// address.`;
    }
    return null;
  }
  if (typeof base === "number" || typeof base === "boolean") {
    return typeof value === typeof base ? null : `${where} has the wrong type.`;
  }
  if (Array.isArray(base)) {
    if (!Array.isArray(value)) return `${where} must be a list.`;
    if (fixed.has(path) && value.length !== base.length) {
      return `${where} must have exactly ${base.length} items.`;
    }
    if (value.length > 200) return `${where} has too many items.`;
    const itemShape = base[0];
    if (itemShape === undefined) return value.length ? `${where} must be empty.` : null;
    for (const [i, item] of value.entries()) {
      const problem = conforms(itemShape, item, `${path}[]`, fixed);
      if (problem) return problem.replace(`${path}[]`, `${path}[${i + 1}]`);
    }
    return null;
  }
  if (base && typeof base === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value))
      return `${where} must be an object.`;
    const baseKeys = Object.keys(base);
    const keys = Object.keys(value);
    if (keys.length !== baseKeys.length || keys.some((k) => !baseKeys.includes(k))) {
      return `${where} has unexpected fields.`;
    }
    for (const k of baseKeys) {
      const problem = conforms(
        (base as Record<string, unknown>)[k],
        (value as Record<string, unknown>)[k],
        path ? `${path}.${k}` : k,
        fixed,
      );
      if (problem) return problem;
    }
    return null;
  }
  return `${where} can't be edited.`;
}
