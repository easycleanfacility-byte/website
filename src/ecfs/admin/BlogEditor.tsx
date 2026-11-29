import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ExternalLink, ImageIcon, Plus, Trash2 } from "lucide-react";
import { blogTopicKeys, blogTopics } from "../blog";
import type { BlogEntry } from "../content-registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveBlogFn, slugPattern } from "./content.functions";
import { MediaPicker } from "./MediaPicker";
import { Panel, errorText } from "./ui";

type Section = { title: string; text: string; checklist: string };

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

export const emptyEntry = (): BlogEntry => ({
  slug: "",
  title: "",
  description: "",
  topics: ["facility-management"],
  image: { url: "", alt: "" },
  sections: [{ title: "", text: "" }],
  status: "draft",
  publishedAt: new Date().toISOString().slice(0, 10),
});

export function BlogEditor({
  initial,
  isNew,
  builtIn = false,
}: {
  initial: BlogEntry;
  isNew: boolean;
  builtIn?: boolean;
}) {
  const navigate = useNavigate();
  const [entry, setEntry] = useState(initial);
  const [sections, setSections] = useState<Section[]>(
    initial.sections.map((s) => ({
      title: s.title,
      text: s.text ?? "",
      checklist: (s.checklist ?? []).join("\n"),
    })),
  );
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof BlogEntry>(key: K, value: BlogEntry[K]) =>
    setEntry((e) => ({ ...e, [key]: value }));
  const setSection = (index: number, patch: Partial<Section>) =>
    setSections((list) => list.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const move = (index: number, by: number) =>
    setSections((list) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      if (item) next.splice(index + by, 0, item);
      return next;
    });

  async function save(status: BlogEntry["status"]) {
    const payload: BlogEntry = {
      ...entry,
      status,
      sections: sections.map((s) => {
        const checklist = s.checklist
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        return {
          title: s.title,
          ...(s.text.trim() ? { text: s.text } : {}),
          ...(checklist.length ? { checklist } : {}),
        };
      }),
    };
    if (!slugPattern.test(payload.slug)) {
      toast.error("Use lowercase letters, numbers and hyphens in the address.");
      return;
    }
    setSaving(true);
    try {
      const result = await saveBlogFn({
        data: { entry: payload, ...(isNew ? {} : { previousSlug: initial.slug }) },
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(status === "published" ? "Post published." : "Draft saved.");
      setEntry(payload);
      await navigate({
        to: "/admin/blog/$slug",
        params: { slug: result.slug },
        replace: true,
      });
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-6">
        <Panel className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={entry.title}
              maxLength={140}
              onChange={(e) => {
                const title = e.target.value;
                setEntry((current) => ({
                  ...current,
                  title,
                  ...(slugTouched ? {} : { slug: slugify(title) }),
                }));
              }}
              placeholder="e.g. How to plan housekeeping for a new office"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">Web address</Label>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <span className="shrink-0">/blog/</span>
              <Input
                id="slug"
                value={entry.slug}
                maxLength={80}
                disabled={builtIn}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value) || e.target.value.toLowerCase());
                }}
              />
            </div>
            {builtIn && (
              <p className="text-xs text-muted-foreground">
                Built-in posts keep their address so existing links keep working.
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Summary</Label>
            <Textarea
              id="description"
              value={entry.description}
              maxLength={300}
              rows={3}
              onChange={(e) => set("description", e.target.value)}
              placeholder="One or two sentences shown on the blog page and in Google results (120–160 characters works best)."
            />
            <p className="text-right text-xs text-muted-foreground">
              {entry.description.length}/300
            </p>
          </div>
        </Panel>

        <div className="space-y-4">
          {sections.map((section, index) => (
            <Panel key={index} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-muted-foreground">Section {index + 1}</h3>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move section up"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move section down"
                    disabled={index === sections.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove section"
                    disabled={sections.length === 1}
                    onClick={() => setSections((list) => list.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <Input
                value={section.title}
                onChange={(e) => setSection(index, { title: e.target.value })}
                placeholder="Section heading"
                aria-label={`Section ${index + 1} heading`}
              />
              <Textarea
                value={section.text}
                rows={6}
                onChange={(e) => setSection(index, { text: e.target.value })}
                placeholder="Paragraph text"
                aria-label={`Section ${index + 1} text`}
              />
              <Textarea
                value={section.checklist}
                rows={3}
                onChange={(e) => setSection(index, { checklist: e.target.value })}
                placeholder="Optional checklist: one item per line"
                aria-label={`Section ${index + 1} checklist`}
              />
            </Panel>
          ))}
          <Button
            variant="outline"
            onClick={() => setSections((list) => [...list, { title: "", text: "", checklist: "" }])}
          >
            <Plus className="size-4" /> Add section
          </Button>
        </div>
      </div>

      <aside className="space-y-6">
        <Panel className="space-y-3">
          <p className="text-sm">
            Status:{" "}
            <strong>
              {entry.status === "published" ? "Published" : "Draft (not on the website)"}
            </strong>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => save("published")} disabled={saving}>
              {entry.status === "published" ? "Save changes" : "Publish"}
            </Button>
            <Button variant="outline" onClick={() => save("draft")} disabled={saving}>
              {entry.status === "published" ? "Unpublish" : "Save draft"}
            </Button>
          </div>
          {!isNew && initial.status === "published" && (
            <a
              href={`/blog/${initial.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              View on website <ExternalLink className="size-3.5" />
            </a>
          )}
          <div className="space-y-1.5 pt-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={entry.publishedAt}
              onChange={(e) => set("publishedAt", e.target.value)}
            />
          </div>
        </Panel>
        <Panel className="space-y-2">
          <Label>Topics</Label>
          {blogTopicKeys.map((topic) => (
            <label key={topic} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={entry.topics.includes(topic)}
                onChange={(e) =>
                  set(
                    "topics",
                    e.target.checked
                      ? [...entry.topics, topic]
                      : entry.topics.filter((t) => t !== topic),
                  )
                }
              />
              {blogTopics[topic]}
            </label>
          ))}
        </Panel>
        <Panel className="space-y-3">
          <Label>Cover image</Label>
          {entry.image.url ? (
            <img
              src={entry.image.url}
              alt=""
              className="aspect-video w-full rounded-lg object-cover"
            />
          ) : (
            <div className="grid aspect-video place-items-center rounded-lg bg-muted text-muted-foreground">
              <ImageIcon className="size-8" />
            </div>
          )}
          <Button variant="outline" size="sm" onClick={() => setPicking(true)}>
            {entry.image.url ? "Change image" : "Choose image"}
          </Button>
          <Input
            value={entry.image.alt}
            maxLength={300}
            onChange={(e) => set("image", { ...entry.image, alt: e.target.value })}
            placeholder="Describe the image"
            aria-label="Cover image description"
          />
        </Panel>
      </aside>
      <MediaPicker
        kind="image"
        open={picking}
        onOpenChange={setPicking}
        onPick={(item) => set("image", { url: item.url, alt: item.alt || entry.image.alt })}
      />
    </div>
  );
}
