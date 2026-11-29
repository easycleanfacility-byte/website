import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Footer, Header } from "@/ecfs/Chrome";
import { glossary } from "@/ecfs/glossary";
import { findDetail } from "@/ecfs/pages";
import { AssessmentBand, PhotoMasthead } from "@/ecfs/PageVisuals";
import { sitePages } from "@/ecfs/site-pages";
import { breadcrumbs, headMeta, organizationId, pageUrl, schemaScript } from "@/ecfs/seo";

const page = sitePages["glossary"];

const glossarySchema = {
  "@type": "DefinedTermSet",
  "@id": pageUrl("/glossary"),
  name: page.headline,
  description: page.description,
  publisher: { "@id": organizationId },
  hasDefinedTerm: glossary.map((t) => ({
    "@type": "DefinedTerm",
    "@id": pageUrl(`/glossary#${t.id}`),
    name: t.term,
    description: t.definition,
    inDefinedTermSet: pageUrl("/glossary"),
    ...(t.slug && { url: pageUrl(`/${t.slug}`) }),
  })),
};

export const Route = createFileRoute("/glossary")({
  head: () => ({
    ...headMeta(`${page.headline} | ECFS`, page.description, "/glossary"),
    scripts: [schemaScript([breadcrumbs(page.name, "/glossary"), glossarySchema])],
  }),
  component: GlossaryPage,
});

function GlossaryPage() {
  return (
    <>
      <Header />
      <main id="main">
        <PhotoMasthead title={page.headline} description={page.description} label={page.name} />
        <section className="site-wrap py-12 md:py-20">
          <nav aria-label="Glossary terms" className="mb-10 flex flex-wrap gap-2">
            {glossary.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                className="rounded-full border px-3.5 py-1.5 text-sm font-semibold text-foreground/80 transition-colors hover:border-aqua hover:text-deep-aqua"
              >
                {t.term.replace(/\s*\(.*\)$/, "")}
              </a>
            ))}
          </nav>
          <dl className="grid gap-4 md:grid-cols-2">
            {glossary.map((t) => {
              const detail = t.slug ? findDetail(t.slug) : undefined;
              return (
                <div
                  key={t.id}
                  id={t.id}
                  className="card-lift flex scroll-mt-28 flex-col p-6 md:p-7"
                >
                  <dt className="font-display text-lg font-bold md:text-xl">{t.term}</dt>
                  <dd className="mt-2 flex-1 leading-relaxed text-foreground/80">{t.definition}</dd>
                  {detail && (
                    <dd className="mt-4">
                      <Link
                        to="/$page"
                        params={{ page: detail.slug }}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-deep-aqua hover:underline"
                      >
                        ECFS {detail.name} <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    </dd>
                  )}
                </div>
              );
            })}
          </dl>
        </section>
        <AssessmentBand />
      </main>
      <Footer />
    </>
  );
}
