import { createServerFn } from "@tanstack/react-start";
import { enquiryInput } from "./enquiry";

/** Public: saves a contact-form enquiry so it appears in /admin/enquiries. */
export const submitEnquiry = createServerFn({ method: "POST" })
  .validator((input: unknown) => enquiryInput.parse(input))
  .handler(async ({ data }) => {
    const { website, ...fields } = data;
    // Bots fill the hidden field; pretend it worked so they don't retry.
    if (website) return { saved: true };
    const { clientIp } = await import("@/server/session");
    const { enquiryLimiter, saveEnquiry } = await import("@/server/enquiries");
    const ip = clientIp();
    if (enquiryLimiter.blocked(ip)) return { saved: false, reason: "rate" as const };
    enquiryLimiter.hit(ip);
    try {
      const id = await saveEnquiry(fields, ip);
      // Email ECFS before replying: hosted server instances can be paused as soon as the
      // response is sent, which would cut off a background send. A mail problem never loses
      // the enquiry (it's already saved and in /admin), and notifyNewEnquiry never throws.
      const { notifyNewEnquiry } = await import("@/server/notify");
      await notifyNewEnquiry(id, fields);
      return { saved: true };
    } catch (error) {
      console.error("Enquiry could not be saved", error);
      return { saved: false, reason: "error" as const };
    }
  });
