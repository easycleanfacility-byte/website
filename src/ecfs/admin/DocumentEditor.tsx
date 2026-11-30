import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ImageIcon, Plus, Trash2, Video } from "lucide-react";
import { iconFromName, iconNames } from "../icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaPicker } from "./MediaPicker";
import type { MediaKind } from "./media-types";

/**
 * Builds a form from the shape of a content document (see content-registry.ts): text,
 * lists, question/answer pairs, images {url, alt}, videos {src, …} and icons.
 */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

const labels: Record<string, string> = {
  name: "Name",
  short: "Short name (menus)",
  category: "Category",
  icon: "Icon",
  text: "Card summary",
  metaDescription: "Google search description",
  quickAnswer: "Quick answer box",
  question: "Question",
  answer: "Answer",
  heading: "Section heading",
  overview: "Overview paragraphs",
  included: "What's included",
  faqs: "Questions and answers",
  image: "Page photo",
  url: "Image",
  alt: "Image description",
  src: "Video file",
  title: "Title",
  label: "Label",
  top: "Highlight",
  low: "Caption",
  quote: "Review text",
  context: "Job context",
  heroHeading: "Hero heading (H1)",
  heroIntro: "Hero introduction",
  heroButton: "Hero button",
  heroVideoButton: "Hero video button",
  logosLine: "Client logos line",
  managingDirector: "Managing Director portrait",
  siteLogo: "Site logo (header)",
  parallaxSky: "Parallax band: sky background",
  parallaxBuilding: "Parallax band: building (transparent PNG/WebP)",
  mono: "White logo: show it as a dark silhouette",
};

const humanize = (key: string) =>
  labels[key] ??
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/\bTitle\b/, "title")
    .replace(/\bLead\b/, "intro");

const isLong = (key: string, sample: string) =>
  /text|answer|lead|intro|note|quote|description|overview|bio|included/i.test(key) ||
  sample.length > 90;

const isObject = (value: Json | undefined): value is JsonObject =>
  !!value && typeof value === "object" && !Array.isArray(value);
const isImage = (value: Json | undefined): value is { url: string; alt: string } =>
  isObject(value) && typeof value["url"] === "string" && typeof value["alt"] === "string";
const isClip = (value: Json | undefined) => isObject(value) && typeof value["src"] === "string";

/** An empty item with the same shape as `sample`, for "Add" buttons. */
function blank(sample: Json): Json {
  if (typeof sample === "string") return "";
  if (Array.isArray(sample)) return [];
  if (isObject(sample)) {
    return Object.fromEntries(
      Object.entries(sample).map(([k, v]) => [k, k === "icon" ? (v as string) : blank(v)]),
    );
  }
  return sample;
}

type Ctx = { fixed: Set<string>; defaults: Json };

export function DocumentEditor({
  value,
  defaultValue,
  fixedLength,
  onChange,
}: {
  value: Json;
  defaultValue: Json;
  fixedLength: string[];
  onChange: (value: Json) => void;
}) {
  const ctx: Ctx = { fixed: new Set(fixedLength), defaults: defaultValue };
  return (
    <Field value={value} sample={defaultValue} path="" name="" ctx={ctx} onChange={onChange} />
  );
}

function Field({
  value,
  sample,
  path,
  name,
  ctx,
  onChange,
}: {
  value: Json;
  sample: Json | undefined;
  path: string;
  name: string;
  ctx: Ctx;
  onChange: (value: Json) => void;
}): ReactNode {
  const id = `f-${path || "root"}`.replace(/[^\w-]/g, "_");

  if (typeof value === "string") {
    if (name === "icon")
      return <IconSelect id={id} label={humanize(name)} value={value} onChange={onChange} />;
    if (name === "src") {
      return <MediaField kind="video" label={humanize(name)} url={value} onChange={onChange} />;
    }
    if (name === "image") {
      // A list item's own image (e.g. a client logo); empty means "no image".
      return (
        <MediaField kind="image" label="Logo image" url={value} onChange={onChange} clearable />
      );
    }
    const long = isLong(name, typeof sample === "string" ? sample : value);
    return (
      <div className="space-y-1.5">
        {name && <Label htmlFor={id}>{humanize(name)}</Label>}
        {long ? (
          <Textarea
            id={id}
            value={value}
            rows={Math.min(10, Math.max(3, Math.ceil(value.length / 90)))}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
        )}
      </div>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        {humanize(name)}
      </label>
    );
  }

  if (isImage(value)) {
    return (
      <div className="space-y-2 rounded-lg border p-3">
        <MediaField
          kind="image"
          label={humanize(name || "image")}
          url={value.url}
          onChange={(url, alt) => onChange({ ...value, url, ...(alt ? { alt } : {}) })}
        />
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-alt`}>{labels["alt"]}</Label>
          <Input
            id={`${id}-alt`}
            value={value.alt}
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (Array.isArray(value)) {
    const itemSample = Array.isArray(sample) ? sample[0] : undefined;
    return (
      <ListField
        label={name ? humanize(name) : ""}
        items={value}
        itemSample={itemSample ?? value[0] ?? ""}
        path={path}
        ctx={ctx}
        onChange={onChange}
      />
    );
  }

  if (isObject(value)) {
    const sampleObject = isObject(sample) ? sample : undefined;
    const body = (
      <div className={`space-y-4 ${isClip(value) ? "rounded-lg border p-3" : ""}`}>
        {Object.entries(value).map(([key, child]) => (
          <Field
            key={key}
            value={child}
            sample={sampleObject?.[key]}
            path={path ? `${path}.${key}` : key}
            name={key}
            ctx={ctx}
            onChange={(next) => onChange({ ...value, [key]: next })}
          />
        ))}
      </div>
    );
    if (!name) return body;
    return (
      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold">{humanize(name)}</legend>
        {body}
      </fieldset>
    );
  }

  return null;
}

function ListField({
  label,
  items,
  itemSample,
  path,
  ctx,
  onChange,
}: {
  label: string;
  items: Json[];
  itemSample: Json;
  path: string;
  ctx: Ctx;
  onChange: (value: Json) => void;
}) {
  const fixed = ctx.fixed.has(path);
  const set = (index: number, next: Json) =>
    onChange(items.map((item, i) => (i === index ? next : item)));
  const move = (index: number, by: number) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    if (item !== undefined) next.splice(index + by, 0, item);
    onChange(next);
  };
  const simple = typeof itemSample === "string";
  return (
    <div className="space-y-2">
      {label && (
        <p className="text-sm font-semibold">
          {label}{" "}
          {fixed && (
            <span className="font-normal text-muted-foreground">({items.length} items)</span>
          )}
        </p>
      )}
      <ol className="space-y-2">
        {items.map((item, index) => (
          <li
            key={index}
            className={simple ? "flex items-start gap-2" : "rounded-lg border bg-muted/30 p-3"}
          >
            {!simple && (
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">
                  Item {index + 1}
                </span>
                <ItemActions
                  index={index}
                  count={items.length}
                  fixed={fixed}
                  onMove={move}
                  onRemove={() => onChange(items.filter((_, i) => i !== index))}
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <Field
                value={item}
                sample={itemSample}
                path={`${path}[]`}
                name={simple ? "" : ""}
                ctx={ctx}
                onChange={(next) => set(index, next)}
              />
            </div>
            {simple && (
              <ItemActions
                index={index}
                count={items.length}
                fixed={fixed}
                onMove={move}
                onRemove={() => onChange(items.filter((_, i) => i !== index))}
              />
            )}
          </li>
        ))}
      </ol>
      {!fixed && (
        <Button variant="outline" size="sm" onClick={() => onChange([...items, blank(itemSample)])}>
          <Plus className="size-4" /> Add
        </Button>
      )}
    </div>
  );
}

function ItemActions({
  index,
  count,
  fixed,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  fixed: boolean;
  onMove: (index: number, by: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex shrink-0">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Move up"
        disabled={index === 0}
        onClick={() => onMove(index, -1)}
      >
        <ArrowUp className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Move down"
        disabled={index === count - 1}
        onClick={() => onMove(index, 1)}
      >
        <ArrowDown className="size-4" />
      </Button>
      {!fixed && (
        <Button variant="ghost" size="icon" aria-label="Remove" onClick={onRemove}>
          <Trash2 className="size-4" />
        </Button>
      )}
    </div>
  );
}

function IconSelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const Icon = iconFromName(value);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-md border">
          <Icon className="size-4" />
        </span>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          {iconNames.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function MediaField({
  kind,
  label,
  url,
  onChange,
  clearable = false,
}: {
  kind: MediaKind;
  label: string;
  url: string;
  onChange: (url: string, alt?: string) => void;
  clearable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex flex-wrap items-center gap-3">
        {url ? (
          kind === "image" ? (
            <img src={url} alt="" className="h-20 w-32 rounded-md bg-muted object-cover" />
          ) : (
            <video
              src={url}
              muted
              preload="metadata"
              className="h-20 w-32 rounded-md bg-black object-cover"
            />
          )
        ) : (
          <span className="grid h-20 w-32 place-items-center rounded-md bg-muted text-muted-foreground">
            {kind === "image" ? <ImageIcon className="size-6" /> : <Video className="size-6" />}
          </span>
        )}
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          {url ? "Replace" : "Choose"}
        </Button>
        {clearable && url && (
          <Button variant="ghost" size="sm" onClick={() => onChange("")}>
            Remove
          </Button>
        )}
      </div>
      <MediaPicker
        kind={kind}
        open={open}
        onOpenChange={setOpen}
        onPick={(item) => onChange(item.url, item.alt || undefined)}
      />
    </div>
  );
}
