import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { enquiryStatuses } from "../enquiry";
import { requireAdmin } from "./middleware";

const filter = z.object({
  status: z.enum(["all", ...enquiryStatuses]).default("all"),
  q: z.string().max(200).default(""),
});

export const listEnquiriesFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator((input: unknown) => filter.parse(input ?? {}))
  .handler(async ({ data }) => {
    const { enquiryCounts, listEnquiries } = await import("@/server/enquiries");
    const [enquiries, counts] = await Promise.all([listEnquiries(data), enquiryCounts()]);
    return { enquiries, counts };
  });

export const updateEnquiryFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) =>
    z
      .object({
        id: z.number().int(),
        status: z.enum(enquiryStatuses).optional(),
        notes: z.string().max(4000).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { updateEnquiry } = await import("@/server/enquiries");
    const changes: { status?: (typeof enquiryStatuses)[number]; notes?: string } = {};
    if (data.status) changes.status = data.status;
    if (data.notes !== undefined) changes.notes = data.notes;
    await updateEnquiry(data.id, changes);
    return { ok: true };
  });

export const deleteEnquiryFn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator((input: unknown) => z.object({ id: z.number().int() }).parse(input))
  .handler(async ({ data }) => {
    const { deleteEnquiry } = await import("@/server/enquiries");
    await deleteEnquiry(data.id);
    return { ok: true };
  });

export const exportEnquiriesFn = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator((input: unknown) => filter.parse(input ?? {}))
  .handler(async ({ data }) => {
    const { enquiriesCsv, listEnquiries } = await import("@/server/enquiries");
    return enquiriesCsv(await listEnquiries(data));
  });
