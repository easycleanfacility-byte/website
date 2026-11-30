import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Copy, Trash2, Upload } from "lucide-react";
import {
  deleteMediaFn,
  listMediaFn,
  listSiteMediaFn,
  updateMediaAltFn,
} from "@/ecfs/admin/media.functions";
import { SiteMedia } from "@/ecfs/admin/SiteMedia";
import type { MediaItem } from "@/ecfs/admin/media-types";
import { MediaThumb } from "@/ecfs/admin/MediaPicker";
import { PageHeader, errorText, formatDate } from "@/ecfs/admin/ui";
import { acceptFor, formatBytes, uploadFile } from "@/ecfs/admin/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/admin/_panel/media")({
  head: () => ({ meta: [{ title: "Images & videos | ECFS admin" }] }),
  validateSearch: (search: Record<string, unknown>): { tab?: "uploads" | undefined } =>
    search["tab"] === "uploads" ? { tab: "uploads" } : {},
  loader: async () => {
    const [items, slots] = await Promise.all([listMediaFn({ data: {} }), listSiteMediaFn()]);
    return { items, slots };
  },
  component: MediaLibrary,
});

function MediaLibrary() {
  const { items, slots } = Route.useLoaderData();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<{ name: string; progress: number }[]>([]);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const shown = items.filter((item) => filter === "all" || item.kind === filter);

  async function uploadAll(files: File[]) {
    setUploads(files.map((f) => ({ name: f.name, progress: 0 })));
    let done = 0;
    for (const [index, file] of files.entries()) {
      try {
        await uploadFile(file, (progress) =>
          setUploads((list) => list.map((u, i) => (i === index ? { ...u, progress } : u))),
        );
        done++;
      } catch (error) {
        toast.error(`${file.name}: ${errorText(error)}`);
      }
    }
    setUploads([]);
    if (done) toast.success(`${done} file${done === 1 ? "" : "s"} uploaded.`);
    await router.invalidate();
  }

  return (
    <>
      <PageHeader
        title="Images & videos"
        description="Every image and video on the website, and your uploads. Images: JPG, PNG or WebP up to 8 MB. Videos: MP4 or WebM up to 150 MB."
        actions={
          <>
            <input
              ref={input}
              type="file"
              multiple
              accept={acceptFor.any}
              className="hidden"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                if (files.length) void uploadAll(files);
              }}
            />
            <Button onClick={() => input.current?.click()} disabled={uploads.length > 0}>
              <Upload className="size-4" /> Upload files
            </Button>
          </>
        }
      />
      {uploads.length > 0 && (
        <ul className="mb-4 space-y-2 rounded-xl border bg-card p-4 text-sm">
          {uploads.map((u) => (
            <li key={u.name} className="flex items-center gap-3">
              <span className="min-w-0 flex-1 truncate">{u.name}</span>
              <span className="h-2 w-32 overflow-hidden rounded bg-muted">
                <span
                  className="block h-full bg-primary"
                  style={{ width: `${u.progress * 100}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="mb-6 flex w-fit gap-1 rounded-lg border bg-card p-1">
        {(
          [
            [undefined, `On the website (${slots.length})`],
            ["uploads", `Uploads (${items.length})`],
          ] as const
        ).map(([value, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => void navigate({ search: value ? { tab: value } : {} })}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab !== "uploads" ? (
        <SiteMedia slots={slots} onChanged={() => void router.invalidate()} />
      ) : (
        <>
          <div className="mb-4 flex gap-1 rounded-lg border bg-card p-1 w-fit">
            {(["all", "image", "video"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
              >
                {f === "all" ? "All" : f === "image" ? "Images" : "Videos"}
              </button>
            ))}
          </div>
          {shown.length === 0 ? (
            <div className="rounded-xl border bg-card p-10 text-center text-muted-foreground">
              No files yet. Upload images and videos to use them on the website.
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((item) => (
                <MediaCard key={item.id} item={item} onChanged={() => router.invalidate()} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

function MediaCard({ item, onChanged }: { item: MediaItem; onChanged: () => void }) {
  const [alt, setAlt] = useState(item.alt);

  async function saveAlt() {
    if (alt.trim() === item.alt) return;
    try {
      await updateMediaAltFn({ data: { id: item.id, alt } });
      toast.success("Description saved.");
      onChanged();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${item.original_name}? This can't be undone.`)) return;
    try {
      const result = await deleteMediaFn({ data: { id: item.id } });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("File deleted.");
      onChanged();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  return (
    <li className="overflow-hidden rounded-xl border bg-card">
      {item.kind === "video" ? (
        <video
          src={item.url}
          controls
          preload="metadata"
          className="aspect-video w-full bg-black"
        />
      ) : (
        <MediaThumb item={item} />
      )}
      <div className="space-y-2 p-3">
        <p className="truncate text-sm font-medium" title={item.original_name}>
          {item.original_name}
        </p>
        <p className="text-xs text-muted-foreground">
          {item.kind === "image" ? "Image" : "Video"} · {formatBytes(item.size)} ·{" "}
          {formatDate(item.created_at)}
        </p>
        {item.kind === "image" && (
          <Input
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onBlur={saveAlt}
            placeholder="Describe the image (for accessibility and SEO)"
            aria-label={`Description of ${item.original_name}`}
          />
        )}
        <div className="flex justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void navigator.clipboard.writeText(new URL(item.url, window.location.origin).href);
              toast.success("Link copied.");
            }}
          >
            <Copy className="size-4" /> Copy link
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={remove}>
            <Trash2 className="size-4" /> Delete
          </Button>
        </div>
      </div>
    </li>
  );
}
