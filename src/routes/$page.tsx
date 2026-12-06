import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowUpRight, Phone } from "lucide-react";
import { Footer, Header } from "@/ecfs/Chrome";
import { imageFor } from "@/ecfs/imagery";
import {
  AssessmentBand,
  AssessmentLink,
  DetailFaqs,
  DetailList,
  DetailOverview,
  QuickAnswer,
  RelatedLinks,
  PhotoMasthead,
} from "@/ecfs/PageVisuals";
import { DirectoryCards } from "@/ecfs/Sections";
import { CareersBody } from "@/ecfs/Careers";
import { company } from "@/ecfs/content";
import { relatedLinks, relatedServices } from "@/ecfs/related";
import { pageContentFor, pageContentTitles } from "@/ecfs/page-content";
import { quickAnswers } from "@/ecfs/page-content/answers";
import { detailDirectory, findDetail, retiredDetails } from "@/ecfs/pages";
import { metaDescriptions } from "@/ecfs/meta-descriptions";
import {
  breadcrumbs,
  coverageArea,
  faqPageSchema,
  headMeta,
  organizationId,
  pageUrl,
  schemaScript,
  speakableWebPage,
} from "@/ecfs/seo";
import { findBlogPost } from "@/ecfs/blog";

export const Route = createFileRoute("/$page")({
  loader: ({ params }) => {
    const article = findBlogPost(params.page);
    if (article?.legacyUrl)
      throw redirect({ to: "/blog/$slug", params: { slug: article.slug }, statusCode: 301 });
    if (retiredDetails.has(params.page)) throw redirect({ to: "/services", statusCode: 301 });
    const page = findDetail(params.page);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Page unavailable | ECFS" }, { name: "robots", content: "noindex" }],
      };
    const page = loaderData;
    const path = `/${page.slug}`;
    // Industry names alone ("Pharmaceuticals") don't say what the page offers in search results.
    const title =
      page.kind === "Industries"
        ? `Facility Management for ${page.name} | ECFS`
        : `${page.name} | ECFS`;
    const description = metaDescriptions[page.slug] ?? page.text;
    const content = pageContentFor(page.slug);
    const quick = quickAnswers[page.slug];
    const faqs = [
      ...(quick ? [[quick.question, quick.answer] as const] : []),
      ...(content?.faqs ?? []),
    ];
    // Point voice/AI answer engines at the self-contained answer blocks on the page (AEO).
    const speakSelectors = [
      ...(quick ? ['[aria-labelledby="quick-answer"]'] : []),
      ...(content?.faqs?.length ? ['[aria-labelledby="page-faqs"]'] : []),
    ];
    const structured = [
      breadcrumbs(page.name, path, detailDirectory(page.kind)),
      ...(faqs.length ? [faqPageSchema(faqs)] : []),
      ...(speakSelectors.length ? [speakableWebPage(path, speakSelectors)] : []),
    ];
    return {
      ...headMeta(title, description, path),
      scripts: [
        schemaScript([
          ...structured,
          ...(page.kind === "Services"
            ? [
                {
                  "@type": "Service",
                  name: page.name,
                  serviceType: page.name,
                  description: page.text,
                  url: pageUrl(path),
                  provider: { "@id": organizationId },
                  areaServed: coverageArea,
                  // Publish the "What's included" list as a machine-readable offer catalog,
                  // so AI tools can enumerate exactly what the service covers.
                  ...(content?.included?.length
                    ? {
                        hasOfferCatalog: {
                          "@type": "OfferCatalog",
                          name: `${page.name}: what's included`,
                          itemListElement: content.included.map((item) => ({
                            "@type": "Offer",
                            itemOffered: { "@type": "Service", name: item },
                          })),
                        },
                      }
                    : {}),
                },
              ]
            : []),
        ]),
      ],
    };
  },
  component: DetailPage,
});
function DetailPage() {
  const page = Route.useLoaderData();
  const isLegal = page.kind === "Legal";
  const image = imageFor(page.slug, page.kind);
  const hasPhoto = Boolean(image);
  const content = pageContentFor(page.slug);
  const titles = pageContentTitles(page.kind, page.name);
  return (
    <>
      <Header />
      <main id="main">
        <PhotoMasthead
          title={page.name}
          description={page.text}
          label={page.name}
          parent={detailDirectory(page.kind)}
          image={image}
        >
          {!isLegal &&
            (page.slug === "careers" ? (
              <a href="#openings" className="btn-pill btn-light">
                View open positions <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            ) : (
              <AssessmentLink tone={hasPhoto ? "light" : "primary"} />
            ))}
          {!isLegal && (
            <a
              href={`tel:${company.tel}`}
              className={`btn-pill ${hasPhoto ? "btn-ghost-light" : "btn-outline"}`}
            >
              <Phone size={16} aria-hidden="true" />
              {company.phone}
            </a>
          )}
        </PhotoMasthead>
        {page.slug === "careers" && <CareersBody />}
        {quickAnswers[page.slug] && (
          <QuickAnswer
            question={quickAnswers[page.slug]!.question}
            answer={quickAnswers[page.slug]!.answer}
          />
        )}
        {content && page.slug !== "careers" && (
          <>
            <DetailOverview heading={content.heading} paragraphs={content.overview} />
            <DetailList title={titles.included} lines={content.included} />
          </>
        )}
        {page.lines && !content && (
          <DetailList title={isLegal ? "Details" : "What's included"} lines={page.lines} />
        )}
        {content && page.slug !== "careers" && (
          <DetailFaqs title={titles.faqs} faqs={content.faqs} />
        )}
        {!isLegal && page.slug !== "careers" && (
          <section className="site-wrap py-12 md:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="section-title">Related services</h2>
              <Link to="/services" className="btn-pill btn-outline">
                All services <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <DirectoryCards items={relatedServices(page.slug)} />
          </section>
        )}
        {!isLegal && page.slug !== "careers" && <RelatedLinks groups={relatedLinks(page.slug)} />}
        {!isLegal && page.slug !== "careers" && <AssessmentBand />}
      </main>
      <Footer />
    </>
  );
}
