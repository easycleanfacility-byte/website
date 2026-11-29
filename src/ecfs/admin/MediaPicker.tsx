import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { listMediaFn } from "./media.functions";
import type { MediaItem, MediaKind } from "./media-types";
import { acceptFor, uploadFile } from "./upload";
import { errorText } from "./ui";

/** Choose an uploaded image or video, or upload a new one. */
export function MediaPicker({
  kind,
  open,
  onOpenChange,
  onPick,
}: {
  kind: MediaKind;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (item: MediaItem) => void;
}) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let live = true;
    listMediaFn({ data: { kind } })
      .then((list) => live && setItems(list))
      .catch((error) => toast.error(errorText(error)));
    return () => {
      live = false;
    };
  }, [open, kind]);

  async function upload(file: File) {
    setProgress(0);
    try {
      const item = await uploadFile(file, setProgress);
      toast.success("Uploaded.");
      onPick(item);
      onOpenChange(false);
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setProgress(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Choose {kind === "image" ? "an image" : "a video"}</DialogTitle>
          <DialogDescription>
            Pick from your uploads, or upload a new{" "}
            {kind === "image"
              ? "JPG, PNG or WebP image (up to 8 MB)"
              : "MP4 or WebM video (up to 150 MB)"}
            .
          </DialogDescription>
        </DialogHeader>
        <div>
          <input
            ref={input}
            type="file"
            accept={acceptFor[kind]}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void upload(file);
            }}
          />
          <Button onClick={() => input.current?.click()} disabled={progress !== null}>
            <Upload className="size-4" />
            {progress === null ? "Upload new" : `Uploading ${Math.round(progress * 100)}%`}
          </Button>
        </div>
        {items === null ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading…</p>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nothing uploaded yet. Use “Upload new”.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(item);
                    onOpenChange(false);
                  }}
                  className="group block w-full overflow-hidden rounded-lg border text-left hover:ring-2 hover:ring-primary"
                >
                  <MediaThumb item={item} />
                  <span className="block truncate px-2 py-1.5 text-xs">{item.original_name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function MediaThumb({
  item,
  className = "",
}: {
  item: Pick<MediaItem, "url" | "kind" | "alt">;
  className?: string;
}) {
  return item.kind === "image" ? (
    <img
      src={item.url}
      alt={item.alt}
      loading="lazy"
      className={`aspect-video w-full bg-muted object-cover ${className}`}
    />
  ) : (
    <video
      src={`${item.url}#t=0.5`}
      muted
      preload="metadata"
      className={`aspect-video w-full bg-black object-cover ${className}`}
    />
  );
}
