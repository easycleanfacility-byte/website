import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, Mail, MessageCircle, Phone, Search, Trash2 } from "lucide-react";
import {
  deleteEnquiryFn,
  exportEnquiriesFn,
  listEnquiriesFn,
  updateEnquiryFn,
} from "@/ecfs/admin/enquiries.functions";
import { PageHeader, StatusBadge, errorText, formatDate, statusLabel } from "@/ecfs/admin/ui";
import { enquiryStatuses, type Enquiry, type EnquiryStatus } from "@/ecfs/enquiry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

type StatusFilter = EnquiryStatus | "all";
const filters: StatusFilter[] = ["all", ...enquiryStatuses];

export const Route = createFileRoute("/admin/_panel/enquiries")({
  head: () => ({ meta: [{ title: "Enquiries | ECFS admin" }] }),
  validateSearch: (
    search: Record<string, unknown>,
  ): { status?: StatusFilter | undefined; q?: string | undefined } => {
    const status = filters.find((f) => f === search["status"]);
    const q = typeof search["q"] === "string" ? search["q"].slice(0, 200) : undefined;
    return { ...(status && status !== "all" ? { status } : {}), ...(q ? { q } : {}) };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) =>
    listEnquiriesFn({ data: { status: deps.status ?? "all", q: deps.q ?? "" } }),
  component: Enquiries,
});

function Enquiries() {
  const { enquiries, counts } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const router = useRouter();
  const [query, setQuery] = useState(search.q ?? "");
  const [openId, setOpenId] = useState<number | null>(null);
  const open = enquiries.find((e) => e.id === openId) ?? null;

  useEffect(() => {
    const id = setTimeout(() => {
      if ((search.q ?? "") !== query.trim())
        void navigate({
          search: (prev) => ({ ...prev, q: query.trim() || undefined }),
          replace: true,
        });
    }, 300);
    return () => clearTimeout(id);
  }, [query, search.q, navigate]);

  async function exportCsv() {
    try {
      const csv = await exportEnquiriesFn({
        data: { status: search.status ?? "all", q: search.q ?? "" },
      });
      const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `ecfs-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Every callback request sent from the website's contact form."
        actions={
          <Button variant="outline" onClick={exportCsv} disabled={!enquiries.length}>
            <Download className="size-4" /> Export CSV
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg border bg-card p-1">
          {filters.map((f) => {
            const active = (search.status ?? "all") === f;
            const count = f === "all" ? counts.total : counts[f];
            return (
              <button
                key={f}
                type="button"
                onClick={() =>
                  void navigate({
                    search: (prev) => ({ ...prev, status: f === "all" ? undefined : f }),
                  })
                }
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
              >
                {statusLabel[f]} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, city…"
            aria-label="Search enquiries"
            className="pl-9"
          />
        </div>
      </div>

      {enquiries.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center text-muted-foreground">
          {counts.total === 0
            ? "No enquiries yet. They will appear here when someone sends the contact form."
            : "No enquiries match this filter."}
        </div>
      ) : (
        <ul className="overflow-hidden rounded-xl border bg-card">
          {enquiries.map((enquiry) => (
            <li key={enquiry.id} className="border-b last:border-b-0">
              <button
                type="button"
                onClick={() => setOpenId(enquiry.id)}
                className="grid w-full gap-1 px-4 py-3 text-left hover:bg-muted/60 md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-center md:gap-4"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{enquiry.name}</span>
                  <span className="block text-sm text-muted-foreground">{enquiry.phone}</span>
                </span>
                <span className="truncate text-sm">{enquiry.service}</span>
                <span className="text-sm text-muted-foreground">
                  {enquiry.city} · {formatDate(enquiry.created_at)}
                </span>
                <span>
                  <StatusBadge status={enquiry.status} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={!!open} onOpenChange={(value) => !value && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {open && (
            <EnquiryDetail
              key={open.id}
              enquiry={open}
              onChanged={() => router.invalidate()}
              onDeleted={() => {
                setOpenId(null);
                void router.invalidate();
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function EnquiryDetail({
  enquiry,
  onChanged,
  onDeleted,
}: {
  enquiry: Enquiry;
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const [notes, setNotes] = useState(enquiry.notes);
  const whatsapp = `https://wa.me/${enquiry.phone.replace(/[^0-9]/g, "").replace(/^0/, "91")}`;

  async function setStatus(status: EnquiryStatus) {
    try {
      await updateEnquiryFn({ data: { id: enquiry.id, status } });
      toast.success(`Marked as ${statusLabel[status].toLowerCase()}.`);
      onChanged();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  async function saveNotes() {
    try {
      await updateEnquiryFn({ data: { id: enquiry.id, notes } });
      toast.success("Notes saved.");
      onChanged();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  async function remove() {
    if (!window.confirm(`Delete the enquiry from ${enquiry.name}? This can't be undone.`)) return;
    try {
      await deleteEnquiryFn({ data: { id: enquiry.id } });
      toast.success("Enquiry deleted.");
      onDeleted();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  return (
    <div className="space-y-6">
      <SheetHeader>
        <SheetTitle>{enquiry.name}</SheetTitle>
        <SheetDescription>Received {formatDate(enquiry.created_at)}</SheetDescription>
      </SheetHeader>
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <a href={`tel:${enquiry.phone.replace(/[^+0-9]/g, "")}`}>
            <Phone className="size-4" /> Call
          </a>
        </Button>
        <Button asChild size="sm" variant="outline">
          <a href={whatsapp} target="_blank" rel="noreferrer">
            <MessageCircle className="size-4" /> WhatsApp
          </a>
        </Button>
        {enquiry.email && (
          <Button asChild size="sm" variant="outline">
            <a href={`mailto:${enquiry.email}`}>
              <Mail className="size-4" /> Email
            </a>
          </Button>
        )}
      </div>
      <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Phone</dt>
        <dd>{enquiry.phone}</dd>
        <dt className="text-muted-foreground">Email</dt>
        <dd className="break-all">{enquiry.email || "—"}</dd>
        <dt className="text-muted-foreground">Service</dt>
        <dd>{enquiry.service}</dd>
        <dt className="text-muted-foreground">City</dt>
        <dd>{enquiry.city}</dd>
        <dt className="text-muted-foreground">Email alert</dt>
        <dd>
          {enquiry.email_status === "sent"
            ? "Sent to the ECFS inbox"
            : enquiry.email_status === "failed"
              ? "Failed to send (check the email settings on the Admins page)"
              : enquiry.email_status === "off"
                ? "Not sent: email isn't set up"
                : "—"}
        </dd>
        <dt className="text-muted-foreground">Message</dt>
        <dd className="whitespace-pre-wrap">{enquiry.message || "—"}</dd>
      </dl>
      <div className="space-y-2">
        <Label>Status</Label>
        <div className="flex flex-wrap gap-2">
          {enquiryStatuses.map((status) => (
            <Button
              key={status}
              size="sm"
              variant={enquiry.status === status ? "default" : "outline"}
              onClick={() => setStatus(status)}
            >
              {statusLabel[status]}
            </Button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Internal notes</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="e.g. Called on Monday, site visit booked for Thursday"
        />
        <Button size="sm" onClick={saveNotes} disabled={notes === enquiry.notes}>
          Save notes
        </Button>
      </div>
      <Button variant="ghost" className="text-destructive" onClick={remove}>
        <Trash2 className="size-4" /> Delete enquiry
      </Button>
    </div>
  );
}
