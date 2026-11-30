// Email notifications for new contact-form enquiries, sent through any SMTP mailbox
// (Google Workspace, Zoho, Hostinger, …). Configured with SMTP_* settings in .env;
// with no SMTP_HOST set, enquiries are still saved and shown in /admin, just not emailed.
import nodemailer, { type Transporter } from "nodemailer";
import { company } from "@/ecfs/content";
import type { EnquiryInput } from "@/ecfs/enquiry";
import { pageUrl } from "@/ecfs/seo";
import { getDb } from "./db.ts";
import "./env.ts";

const env = (name: string) => process.env[name]?.trim() || undefined;

export type EmailStatus = "sent" | "failed" | "off";

export function emailSettings() {
  const host = env("SMTP_HOST");
  const user = env("SMTP_USER");
  const port = Number(env("SMTP_PORT") ?? 587);
  return {
    enabled: !!host,
    host,
    port,
    // Port 465 uses TLS from the start; 587/25 upgrade with STARTTLS.
    secure: env("SMTP_SECURE") ? env("SMTP_SECURE") === "true" : port === 465,
    user,
    pass: env("SMTP_PASS"),
    from: env("ENQUIRY_EMAIL_FROM") ?? user ?? company.email,
    to: (env("ENQUIRY_EMAIL_TO") ?? company.email)
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean),
  };
}

let cached: { key: string; transporter: Transporter } | null = null;
let testTransport: Transporter | null = null;

/** Tests only: send through this transport instead of SMTP. */
export function setTestTransport(transporter: Transporter | null) {
  testTransport = transporter;
}

function transport() {
  if (testTransport) return testTransport;
  const s = emailSettings();
  const key = JSON.stringify([s.host, s.port, s.secure, s.user, s.pass]);
  if (cached?.key !== key) {
    cached = {
      key,
      transporter: nodemailer.createTransport({
        host: s.host,
        port: s.port,
        secure: s.secure,
        ...(s.user ? { auth: { user: s.user, pass: s.pass ?? "" } } : {}),
        connectionTimeout: 8_000,
        greetingTimeout: 8_000,
        socketTimeout: 15_000,
      }),
    };
  }
  return cached.transporter;
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Header-safe: no line breaks, bounded length.
const oneLine = (value: string, max = 80) => value.replace(/\s+/g, " ").trim().slice(0, max);

type EnquiryFields = Omit<EnquiryInput, "website">;

export function enquiryEmail(enquiry: EnquiryFields, receivedAt = new Date()) {
  const rows: [string, string][] = [
    ["Name", enquiry.name],
    ["Phone", enquiry.phone],
    ["Email", enquiry.email || "—"],
    ["Service", enquiry.service],
    ["City", enquiry.city],
    ["Message", enquiry.message || "—"],
    [
      "Received",
      receivedAt.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      }) + " IST",
    ],
  ];
  const adminUrl = pageUrl("/admin/enquiries");
  const subject = `New enquiry: ${oneLine(enquiry.name, 60)} – ${oneLine(enquiry.service, 60)}, ${oneLine(enquiry.city, 40)}`;
  const text = [
    "A new enquiry was sent from the website contact form.",
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    `Manage it in the admin panel: ${adminUrl}`,
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0f172a">
<p>A new enquiry was sent from the website contact form.</p>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(
      ([label, value]) =>
        `<tr><td style="color:#64748b;vertical-align:top;white-space:nowrap">${label}</td><td style="white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
    )
    .join("")}</table>
<p><a href="${escapeHtml(adminUrl)}">Open enquiries in the admin panel</a></p>
</div>`;
  const phoneDigits = enquiry.phone.replace(/[^+0-9]/g, "");
  return { subject, text, html, phoneDigits };
}

/** Email ECFS about a saved enquiry. Never throws; returns and stores the outcome. */
export async function notifyNewEnquiry(id: number, enquiry: EnquiryFields): Promise<EmailStatus> {
  const settings = emailSettings();
  let status: EmailStatus = "off";
  if (settings.enabled || testTransport) {
    try {
      const message = enquiryEmail(enquiry);
      await transport().sendMail({
        from: { name: "ECFS website", address: settings.from },
        to: settings.to,
        // "Reply" goes straight to the customer when they gave an email address.
        ...(enquiry.email
          ? { replyTo: { name: oneLine(enquiry.name), address: enquiry.email } }
          : {}),
        subject: message.subject,
        text: message.text,
        html: message.html,
      });
      status = "sent";
    } catch (error) {
      status = "failed";
      console.error(
        "Enquiry email could not be sent:",
        error instanceof Error ? error.message : error,
      );
    }
  }
  try {
    await (await getDb()).run("UPDATE enquiries SET email_status = ? WHERE id = ?", status, id);
  } catch {
    /* the enquiry itself is already saved */
  }
  return status;
}

/** Admin "Send test email" button. */
export async function sendTestEmail(requestedBy: string) {
  const settings = emailSettings();
  if (!settings.enabled) {
    throw new Error("Email isn't set up yet. Add the SMTP settings to .env and restart the site.");
  }
  await transport().sendMail({
    from: { name: "ECFS website", address: settings.from },
    to: settings.to,
    subject: "Test: ECFS website enquiry emails are working",
    text: `This is a test sent from the ECFS admin panel by ${requestedBy}. New contact-form enquiries will be emailed to this address.`,
  });
  return settings.to;
}
