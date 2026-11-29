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
