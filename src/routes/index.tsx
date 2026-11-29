import { createFileRoute } from "@tanstack/react-router";
import { Header, Footer } from "@/ecfs/Chrome";
import { Hero } from "@/ecfs/Hero";
import { Services, Industries, WhyECFS, Process, TrackRecord, FAQ } from "@/ecfs/Sections";
import { ClientLogoMarquee, Testimonials } from "@/ecfs/Testimonials.tsx";
import { AssessmentBand } from "@/ecfs/PageVisuals";
import { VideoShowcase } from "@/ecfs/Media";
import { WorkplaceParallax } from "@/ecfs/WorkplaceParallax";
import { headMeta, homeDesc, homeSchema, homeTitle } from "@/ecfs/seo";

export const Route = createFileRoute("/")({
  head: () => ({ ...headMeta(homeTitle, homeDesc, "/"), scripts: [homeSchema] }),
  component: Index,
});
function Index() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <ClientLogoMarquee />
        <Services />
        <Industries />
        <WhyECFS />
        <VideoShowcase />
        <Process />
        <TrackRecord />
        <Testimonials />
        <WorkplaceParallax />
        <FAQ />
        <AssessmentBand />
      </main>
      <Footer />
    </>
  );
}
