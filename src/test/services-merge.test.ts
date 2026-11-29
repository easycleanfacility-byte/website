import { isRedirect } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { detailDirectory, findDetail } from "@/ecfs/pages";
import { sitePagePaths } from "@/ecfs/site-pages";
import { Route as BlogArticleRoute } from "@/routes/blog_.$slug";
import { Route as MaintenanceAdviserRoute } from "@/routes/maintenance-adviser";
import { Route as PageRoute } from "@/routes/$page";
import { Route as ServiceAreasRoute } from "@/routes/service-areas";

describe("Services and service areas on one page", () => {
  it("permanently redirects the old Service Areas address to the Services section", () => {
    let thrown: unknown;
    try {
      (ServiceAreasRoute.options.beforeLoad as () => void)();
    } catch (error) {
      thrown = error;
    }
    expect(isRedirect(thrown)).toBe(true);
    const options = (thrown as { options: Record<string, unknown> }).options;
    expect(options).toMatchObject({ to: "/services", hash: "service-areas", statusCode: 301 });
  });

  it("permanently redirects the retired MEP maintenance page to Services", async () => {
    let thrown: unknown;
    try {
      await (PageRoute.options.loader as (ctx: { params: { page: string } }) => unknown)({
        params: { page: "mep-maintenance" },
      });
    } catch (error) {
      thrown = error;
    }
    expect(isRedirect(thrown)).toBe(true);
    expect((thrown as { options: Record<string, unknown> }).options).toMatchObject({
      to: "/services",
      statusCode: 301,
    });
    expect(findDetail("mep-maintenance")).toBeUndefined();
  });

  it("permanently redirects the retired maintenance checklist article to the blog", async () => {
    let thrown: unknown;
    try {
      await (BlogArticleRoute.options.loader as (ctx: { params: { slug: string } }) => unknown)({
        params: { slug: "preventive-facility-maintenance-checklist" },
      });
    } catch (error) {
      thrown = error;
    }
    expect(isRedirect(thrown)).toBe(true);
    expect((thrown as { options: Record<string, unknown> }).options).toMatchObject({
      to: "/blog",
      statusCode: 301,
    });
  });

  it("permanently redirects the retired maintenance adviser to the contact page", () => {
    let thrown: unknown;
    try {
      (MaintenanceAdviserRoute.options.beforeLoad as () => void)();
    } catch (error) {
      thrown = error;
    }
    expect(isRedirect(thrown)).toBe(true);
    expect((thrown as { options: Record<string, unknown> }).options).toMatchObject({
      to: "/contact",
      statusCode: 301,
    });
    expect(sitePagePaths).not.toContain("/maintenance-adviser");
  });

  it("files area pages under Services in breadcrumbs", () => {
    expect(detailDirectory("Service Areas")).toEqual({ name: "Services", path: "/services" });
  });

  it("keeps the redirecting address out of the sitemap page list", () => {
    expect(sitePagePaths).toContain("/services");
    expect(sitePagePaths).not.toContain("/service-areas");
  });
});
