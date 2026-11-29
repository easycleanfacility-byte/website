import { createFileRoute, redirect } from "@tanstack/react-router";

// The maintenance adviser was retired when ECFS stopped offering technical (MEP)
// maintenance. Keep this address so existing links and bookmarks reach the contact
// page instead of a 404.
export const Route = createFileRoute("/maintenance-adviser")({
  beforeLoad: () => {
    throw redirect({ to: "/contact", statusCode: 301 });
  },
});
