import { company } from "../content";
import type { PageContent } from "./types";

/** Month the privacy notice last changed. Update it whenever the notice changes. */
export const privacyUpdated = "November 2026";

// Describes what the site actually does: the callback form saves the enquiry in the
// site's own database (shown to ECFS staff in the admin panel) and can also prepare a
// WhatsApp message. Enquiries from the retired maintenance form are still held in the
// old Lovable Cloud (Supabase) database; keep that item until that data is deleted.
// Keep this in step with Contact.tsx and any future form or server function. Have it
// reviewed before publishing changes.
export const privacyContent: PageContent = {
  heading: "How ECFS handles your information",
  overview: [
    `${company.legal} ("ECFS") runs this website. This notice explains what information the site collects when you contact us, why we collect it, who processes it for us and how you can have it corrected or deleted.`,
    "We collect only what we need to reply to you and to arrange facility services. We do not sell your information, share it for marketing or show it publicly, and the site does not use advertising or analytics cookies.",
    `If you have a question about this notice or want to use your rights, email ${company.email} or call ${company.phone}. Last updated ${privacyUpdated}.`,
  ],
  included: [
    "Callback form (Contact page): the name, phone number, optional email, city, service and message you send are stored in our database so our team can call you back, and only ECFS staff can see them. After sending, you can also choose to prepare a WhatsApp message with the same details.",
    "Emails, calls and job applications: if you contact ECFS directly or email a CV, we use those details to reply and, for applications, to assess you for current roles.",
    "Earlier maintenance enquiries: the site used to have a maintenance enquiry form. If you used it, the name, email address, facility city and issue description you sent are still stored in our database. You can ask us to delete them at any time.",
    "Technical error reports: if part of the site fails, technical details of the error are sent to our hosting platform so it can be fixed. They do not include what you type into forms.",
    "Admin sign-in: ECFS staff who manage the website sign in to a private admin area. A small cookie keeps them signed in; visitors never receive it.",
    "Service providers: our website hosting provider processes information only to run the site for ECFS.",
  ],
  faqs: [
    [
      "How long does ECFS keep my details?",
      "Enquiry details are kept only as long as needed to handle your request and any service that follows, and to meet legal or accounting obligations. Job applications are kept while we assess them against current roles. After that we delete them or ask whether you would like us to keep them on file.",
    ],
    [
      "How do I see, correct or delete my information?",
      `Email ${company.email} with the name and email address you used, and tell us what you would like changed or deleted. We may ask you to confirm your identity before acting on the request, and we will reply as soon as we reasonably can.`,
    ],
    [
      "Does the site use tracking cookies?",
      "No. The site does not use advertising or analytics cookies. Your browser may store small technical settings needed for the site to work, which are not used to track you.",
    ],
  ],
};
