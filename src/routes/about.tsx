import { createFileRoute } from "@tanstack/react-router";
import { HiringBand, KeyFacts, MissionVision, WhoWeAre } from "@/ecfs/About";
import { Footer, Header } from "@/ecfs/Chrome";
import { photos } from "@/ecfs/imagery";
import { AssessmentBand, AssessmentLink, PhotoMasthead } from "@/ecfs/PageVisuals";
import { aboutPage } from "@/ecfs/pages";
import { ManagingDirector, Process, TrackRecord } from "@/ecfs/Sections";
import { breadcrumbs, headMeta, managingDirectorSchema, schemaScript } from "@/ecfs/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    ...headMeta(`${aboutPage.name} | ECFS`, aboutPage.text, "/about"),
    scripts: [schemaScript([breadcrumbs("About", "/about"), managingDirectorSchema])],
  }),
  component: About,
});

function About() {
  return (
    <>
      <Header />
      <main id="main">
        <PhotoMasthead
          title={aboutPage.name}
          description={aboutPage.text}
          label="About"
          image={photos.supervision}
        >
          <AssessmentLink tone="light" />
        </PhotoMasthead>
        <WhoWeAre />
        <MissionVision />
        <TrackRecord />
        <KeyFacts />
        <ManagingDirector />
        <Process />
        <HiringBand />
        <AssessmentBand />
      </main>
      <Footer />
    </>
  );
}
