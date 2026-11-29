import { createFileRoute, redirect } from "@tanstack/react-router";

// Service areas now live on the Services page. Keep this address so existing
// links and bookmarks land on that section instead of a 404.
export const Route = createFileRoute("/service-areas")({
  beforeLoad: () => {
    throw redirect({ to: "/services", hash: "service-areas", statusCode: 301 });
  },
});
