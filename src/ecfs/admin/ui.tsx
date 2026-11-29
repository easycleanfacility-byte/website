import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import type { EnquiryStatus } from "../enquiry";

export const statusLabel: Record<EnquiryStatus | "all", string> = {
  all: "All",
  new: "New",
  contacted: "Contacted",
  closed: "Closed",
};

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  const variant = status === "new" ? "default" : status === "contacted" ? "secondary" : "outline";
  return <Badge variant={variant}>{statusLabel[status]}</Badge>;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border bg-card p-5 ${className}`}>{children}</section>;
}

export function formatDate(value: string) {
  // SQLite datetime('now') is UTC without a zone marker.
  const date = new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

/** Read `{ ok, error }` results from admin server functions and turn failures into thrown errors. */
export function unwrap<T extends { ok: boolean; error?: string }>(result: T) {
  if (!result.ok) throw new Error(result.error ?? "Something went wrong.");
  return result;
}

export function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}
