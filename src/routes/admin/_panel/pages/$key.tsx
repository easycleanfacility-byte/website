import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ExternalLink, RotateCcw } from "lucide-react";
import {
  getContentDocFn,
  resetContentDocFn,
  saveContentDocFn,
} from "@/ecfs/admin/content.functions";
import { DocumentEditor } from "@/ecfs/admin/DocumentEditor";
import { PageHeader, Panel, errorText, formatDate } from "@/ecfs/admin/ui";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/_panel/pages/$key")({
  head: () => ({ meta: [{ title: "Edit content | ECFS admin" }] }),
  loader: ({ params }) => getContentDocFn({ data: { key: params.key } }),
  component: EditDoc,
});

function EditDoc() {
  const doc = Route.useLoaderData();
  // Remount the form whenever the stored version changes (after save or restore).
  return <Editor key={`${doc.key}:${doc.editedAt ?? "default"}:${doc.value.length}`} doc={doc} />;
}

function Editor({ doc }: { doc: ReturnType<typeof Route.useLoaderData> }) {
  const router = useRouter();
  const [value, setValue] = useState(() => JSON.parse(doc.value));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(value) !== doc.value;

  async function save() {
    setSaving(true);
    try {
      const result = await saveContentDocFn({
        data: { key: doc.key, value: JSON.stringify(value) },
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Saved. The website now shows your changes.");
      await router.invalidate();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSaving(false);
    }
  }

  async function restore() {
    if (!window.confirm("Restore the original content? Your edits to this section will be lost."))
      return;
    try {
      await resetContentDocFn({ data: { key: doc.key } });
      toast.success("Original content restored.");
      await router.invalidate();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  const actions = (
    <>
      <Button variant="outline" asChild>
        <a href={doc.path} target="_blank" rel="noreferrer">
          <ExternalLink className="size-4" /> View on site
        </a>
      </Button>
      {doc.editedAt && (
        <Button variant="outline" onClick={restore}>
          <RotateCcw className="size-4" /> Restore original
        </Button>
      )}
      <Button onClick={save} disabled={!dirty || saving}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </>
  );

  return (
    <>
      <Link
        to="/admin/pages"
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All page content
      </Link>
      <PageHeader
        title={doc.label}
        description={
          doc.editedAt
            ? `${doc.group} · last edited ${formatDate(doc.editedAt)}${doc.editedBy ? ` by ${doc.editedBy}` : ""}`
            : `${doc.group} · showing the original content`
        }
        actions={actions}
      />
      <p className="mb-4 max-w-3xl text-sm text-muted-foreground">
        Some original text includes your phone number, email or years in business. If you edit that
        text, check those details are still correct.
      </p>
      <Panel className="max-w-3xl">
        <DocumentEditor
          value={value}
          defaultValue={JSON.parse(doc.defaultValue)}
          fixedLength={doc.fixedLength}
          onChange={setValue}
        />
      </Panel>
      <div className="sticky bottom-0 mt-4 flex max-w-3xl justify-end gap-2 border-t bg-muted/80 py-3 backdrop-blur">
        {dirty && (
          <span className="mr-auto self-center text-sm text-muted-foreground">Unsaved changes</span>
        )}
        <Button onClick={save} disabled={!dirty || saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </>
  );
}
