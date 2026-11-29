import { createFileRoute } from "@tanstack/react-router";
import { Footer, Header } from "@/ecfs/Chrome";
import { photos } from "@/ecfs/imagery";
import { AssessmentBand, DetailFaqs, DetailOverview, PhotoMasthead } from "@/ecfs/PageVisuals";
import { directoryContent } from "@/ecfs/page-content/directories";
import { sitePages } from "@/ecfs/site-pages";
import { breadcrumbs, faqPageSchema, headMeta, schemaScript } from "@/ecfs/seo";
import { ServiceAreas, Services } from "@/ecfs/Sections";
import { VideoShowcase } from "@/ecfs/Media";

const page = sitePages["services"];
const copy = directoryContent["services"];
const coverage = directoryContent["service-areas"];
const allFaqs = [...copy.faqs, ...coverage.faqs];
export const Route = createFileRoute("/services")({
  head: () => ({
    ...headMeta(`${page.headline} | ECFS`, page.description, "/services"),
    scripts: [schemaScript([breadcrumbs(page.name, "/services"), faqPageSchema(allFaqs)])],
  }),
  component: ServicesPage,
});
function ServicesPage() {
  return (
    <>
      <Header />
      <main id="main">
        <PhotoMasthead
          title={page.headline}
          description={page.description}
          label={page.name}
          image={photos.cleaning}
        />
        <Services directory />
        <ServiceAreas />
        <DetailOverview heading={copy.heading} paragraphs={copy.overview} />
        <DetailOverview heading={coverage.heading} paragraphs={coverage.overview} />
        <DetailFaqs title="Questions about our services and coverage" faqs={allFaqs} />
        <VideoShowcase />
        <AssessmentBand />
      </main>
      <Footer />
    </>
  );
}
