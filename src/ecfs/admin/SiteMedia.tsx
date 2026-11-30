import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink, ImageIcon, RefreshCw, RotateCcw, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { replaceSiteMediaFn, restoreSiteMediaFn } from "./media.functions";
import type { SiteMediaSlot } from "./media-types";
import { MediaPicker } from "./MediaPicker";
import { errorText } from "./ui";

const groupOrder: SiteMediaSlot["group"][] = [
  "Site photos",
  "Videos",
  "Page photos",
  "Blog covers",
  "Client logos",
];

const groupHelp: Record<SiteMediaSlot["group"], string> = {
  "Site photos":
    "Shared photos. Replacing one updates every place listed under it, including pages and blog posts that use it.",
  Videos: "Clips on the home page. Each plays muted on a loop until opened full screen.",
  "Page photos": "Photos chosen for a single page.",
  "Blog covers": "Cover images uploaded for blog posts.",
  "Client logos": "The scrolling client-logo strip on the home page.",
};

/** Every image and video the website shows, with replace / restore for each. */
export function SiteMedia({ slots, onChanged }: { slots: SiteMediaSlot[]; onChanged: () => void }) {
  return (
    <div className="space-y-10">
      {groupOrder.map((group) => {
        const items = slots.filter((s) => s.group === group);
        if (!items.length) return null;
        const body = (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((slot) => (
              <SlotCard key={slot.id} slot={slot} onChanged={onChanged} />
            ))}
          </ul>
        );
        return (
          <section key={group}>
            {group === "Client logos" ? (
              <details>
                <summary className="mb-3 cursor-pointer">
                  <span className="text-lg font-semibold">
                    {group} <span className="text-muted-foreground">({items.length})</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {groupHelp[group]} Click to show them.
                  </span>
                </summary>
                {body}
              </details>
            ) : (
              <>
                <h2 className="text-lg font-semibold">
                  {group} <span className="text-muted-foreground">({items.length})</span>
                </h2>
                <p className="mb-3 text-sm text-muted-foreground">{groupHelp[group]}</p>
                {body}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}

function SlotCard({ slot, onChanged }: { slot: SiteMediaSlot; onChanged: () => void }) {
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const isLogo = slot.group === "Client logos";

  async function replace(url: string, alt: string) {
    setBusy(true);
    try {
      const result = await replaceSiteMediaFn({
        data: { target: slot.target, url, ...(alt ? { alt } : {}) },
      });
      if (!result.ok) throw new Error(result.error);
      toast.success(`${slot.label} replaced. The website now shows the new file.`);
      onChanged();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    if (!window.confirm(`Put the original ${slot.kind} back for “${slot.label}”?`)) return;
    setBusy(true);
    try {
      const result = await restoreSiteMediaFn({ data: { target: slot.target } });
      if (!result.ok) throw new Error(result.error);
      toast.success("Original restored.");
      onChanged();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <div
        className={`grid aspect-video place-items-center overflow-hidden ${isLogo ? "bg-white p-6" : "bg-muted"}`}
      >
        {!slot.url ? (
          <span className="text-center text-sm text-muted-foreground">
            {slot.kind === "image" ? (
              <ImageIcon className="mx-auto mb-1 size-6" />
            ) : (
              <Video className="mx-auto mb-1 size-6" />
            )}
            No image
          </span>
        ) : slot.kind === "video" ? (
          <video
            src={slot.url}
            controls
            muted
            preload="metadata"
            className="size-full bg-black object-cover"
          />
        ) : (
          <img
            src={slot.url}
            alt={slot.alt}
            loading="lazy"
            className={`size-full ${isLogo ? "object-contain" : "object-cover"}`}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium">{slot.label}</p>
          {slot.edited && <Badge variant="secondary">Replaced</Badge>}
        </div>
        {slot.alt && <p className="line-clamp-2 text-xs text-muted-foreground">“{slot.alt}”</p>}
        {slot.note && <p className="text-xs text-muted-foreground">{slot.note}</p>}
        {slot.usedOn.length > 0 && (
          <div className="text-xs">
            <p className="font-semibold text-muted-foreground">Used on</p>
            <ul className="mt-1 space-y-0.5">
              {slot.usedOn.map((use) => (
                <li key={use.label}>
                  <a
                    href={use.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    {use.label} <ExternalLink className="size-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <Button size="sm" onClick={() => setPicking(true)} disabled={busy}>
            <RefreshCw className="size-4" /> {slot.url ? "Replace" : "Add image"}
          </Button>
          {slot.edited && slot.target.type === "doc" && (
            <Button size="sm" variant="outline" onClick={restore} disabled={busy}>
              <RotateCcw className="size-4" /> Restore original
            </Button>
          )}
          {isLogo && slot.url && slot.target.type === "doc" && (
            <Button size="sm" variant="ghost" onClick={() => replace("", "")} disabled={busy}>
              Show as text
            </Button>
          )}
        </div>
      </div>
      <MediaPicker
        kind={slot.kind}
        open={picking}
        onOpenChange={setPicking}
        onPick={(item) => void replace(item.url, item.alt)}
      />
    </li>
  );
}
