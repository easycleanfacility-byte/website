import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ParallaxScrolling } from "@/components/ui/parallax-scrolling";
import { parallaxLayers } from "./imagery";

/** Home page brand band: the company tagline sliding behind a facility as you scroll. */
export function WorkplaceParallax() {
  return (
    <section aria-label="We manage your workplace" className="py-10 md:py-16">
      <div className="site-wrap">
        <ParallaxScrolling
          background={parallaxLayers.sky}
          foreground={{ src: parallaxLayers.building.url, alt: parallaxLayers.building.alt }}
          eyebrow="You manage work"
          title="We manage your workplace."
        >
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Housekeeping, cleaning, pest control and trained manpower under one contract, so your
              team can stay focused on its own work.
            </p>
            <Link to="/services" className="btn-pill btn-outline">
              Explore our services <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </ParallaxScrolling>
      </div>
    </section>
  );
}
