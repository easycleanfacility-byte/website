import { z } from "zod";
import { company } from "./content";

export function enquiryUrl(fields: FormData) {
  const values = ["name", "phone", "service", "city", "message"].map((key) =>
    String(fields.get(key) ?? "").trim(),
  );
  const [name, phone, service, city, message] = values;
  const body = `Hello ECFS, I’d like to request a free facility assessment and callback.\n\nName: ${name}\nPhone: ${phone}\nService: ${service}\nCity: ${city}\nMessage: ${message || "—"}`;
  return `https://wa.me/${company.tel.slice(1)}?text=${encodeURIComponent(body)}`;
}

/** WhatsApp chat link to the main ECFS number, with an optional prefilled message. */
export function whatsappHref(
  text = "Hello ECFS, I’d like to know more about your facility services.",
) {
  return `https://wa.me/${company.tel.slice(1)}?text=${encodeURIComponent(text)}`;
}

export const enquiryStatuses = ["new", "contacted", "closed"] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];

/** Shared by the contact form (browser) and submitEnquiry (server). */
export const enquiryInput = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9() .-]{7,24}$/, "Enter a valid phone number."),
  email: z
    .string()
    .trim()
    .max(254)
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Enter a valid email address.",
    ),
  service: z.string().trim().min(1, "Choose a service.").max(120),
  city: z.string().trim().min(1, "Enter your city.").max(80),
  message: z.string().trim().max(1200),
  /** Honeypot: hidden from people, often filled in by spam bots. */
  website: z.string().max(200).optional(),
});
export type EnquiryInput = z.infer<typeof enquiryInput>;

export type Enquiry = {
  id: number;
  created_at: string;
  name: string;
  phone: string;
  email: string | null;
  service: string;
  city: string;
  message: string;
  status: EnquiryStatus;
  notes: string;
  /** Email notification outcome; null for enquiries saved before emails existed. */
  email_status: "sent" | "failed" | "off" | null;
};
