import type { Enquiry, EnquiryInput, EnquiryStatus } from "@/ecfs/enquiry";
import { createRateLimiter } from "./auth.ts";
import { getDb } from "./db.ts";

/** At most 5 enquiries per IP address per 10 minutes. */
export const enquiryLimiter = createRateLimiter(5, 10 * 60 * 1000);

const columns =
  "id, created_at, name, phone, email, service, city, message, status, notes, email_status";

export function saveEnquiry(input: Omit<EnquiryInput, "website">, ip: string | null) {
  const result = getDb()
    .prepare(
      `INSERT INTO enquiries (name, phone, email, service, city, message, ip)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.name,
      input.phone,
      input.email || null,
      input.service,
      input.city,
      input.message,
      ip,
    );
  return Number(result.lastInsertRowid);
}

export type EnquiryFilter = { status?: EnquiryStatus | "all"; q?: string };

export function listEnquiries({ status = "all", q = "" }: EnquiryFilter = {}): Enquiry[] {
  const where: string[] = [];
  const params: string[] = [];
  if (status !== "all") {
    where.push("status = ?");
    params.push(status);
  }
  const term = q.trim();
  if (term) {
    where.push(
      "(name LIKE ? OR phone LIKE ? OR email LIKE ? OR city LIKE ? OR service LIKE ? OR message LIKE ?)",
    );
    params.push(...Array<string>(6).fill(`%${term}%`));
  }
  return getDb()
    .prepare(
      `SELECT ${columns} FROM enquiries ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
       ORDER BY created_at DESC, id DESC LIMIT 1000`,
    )
    .all(...params) as Enquiry[];
}

export function enquiryCounts() {
  const rows = getDb()
    .prepare("SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status")
    .all() as { status: EnquiryStatus; n: number }[];
  const counts = { new: 0, contacted: 0, closed: 0, total: 0 };
  for (const row of rows) {
    counts[row.status] = row.n;
    counts.total += row.n;
  }
  return counts;
}

export function updateEnquiry(id: number, changes: { status?: EnquiryStatus; notes?: string }) {
  const db = getDb();
  if (changes.status)
    db.prepare("UPDATE enquiries SET status = ? WHERE id = ?").run(changes.status, id);
  if (changes.notes !== undefined)
    db.prepare("UPDATE enquiries SET notes = ? WHERE id = ?").run(changes.notes, id);
}

export function deleteEnquiry(id: number) {
  getDb().prepare("DELETE FROM enquiries WHERE id = ?").run(id);
}

function csvCell(value: unknown) {
  const text = value == null ? "" : String(value);
  // Prefix formula-like values so spreadsheet apps don't execute them.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function enquiriesCsv(rows: Enquiry[]) {
  const header = [
    "Received (UTC)",
    "Name",
    "Phone",
    "Email",
    "Service",
    "City",
    "Message",
    "Status",
    "Notes",
  ];
  const lines = rows.map((r) =>
    [r.created_at, r.name, r.phone, r.email, r.service, r.city, r.message, r.status, r.notes]
      .map(csvCell)
      .join(","),
  );
  return [header.map(csvCell).join(","), ...lines].join("\r\n");
}
