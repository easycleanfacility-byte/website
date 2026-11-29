import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { applyOverrides, publicSnapshot, type ContentSnapshot } from "./ecfs/content-registry";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    // Send the admin panel's content edits applied on the server to the browser, and apply
    // them before the first render so hydration matches the server HTML.
    dehydrate: () => ({ content: JSON.stringify(publicSnapshot()) }),
    hydrate: (data: { content: string }) =>
      applyOverrides(JSON.parse(data.content) as ContentSnapshot),
  });

  return router;
};
