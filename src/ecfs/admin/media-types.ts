export type MediaKind = "image" | "video";
export type MediaItem = {
  id: number;
  file: string;
  url: string;
  original_name: string;
  kind: MediaKind;
  mime: string;
  size: number;
  alt: string;
  created_at: string;
};

export type SiteMediaTarget =
  | { type: "doc"; key: string; urlPath: (string | number)[]; altPath?: (string | number)[] }
  | { type: "blog"; slug: string };

/** One image or video position on the website, shown in Images & videos → On the website. */
export type SiteMediaSlot = {
  id: string;
  group: "Site photos" | "Videos" | "Page photos" | "Blog covers" | "Client logos";
  label: string;
  kind: MediaKind;
  url: string;
  alt: string;
  /** Changed from the original that shipped with the site. */
  edited: boolean;
  usedOn: { label: string; href: string }[];
  target: SiteMediaTarget;
  note?: string;
};
