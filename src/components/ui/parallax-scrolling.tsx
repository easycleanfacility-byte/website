import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Layer = { src: string; alt?: string };

export type ParallaxScrollingProps = {
  /** Back layer: drifts the most, so it reads as the farthest away. Decorative. */
  background: string;
  /** Front layer, transparent where the background should show through. */
  foreground: Layer;
  /** Large heading that slides behind the foreground as the band scrolls past. */
  title: ReactNode;
  /** Optional small label above the title. */
  eyebrow?: ReactNode;
  /** Optional content rendered under the visual (caption, links). */
  children?: ReactNode;
  className?: string;
};

/**
 * Layered scroll parallax (sky → title → foreground), driven by GSAP ScrollTrigger.
 *
 * The markup is fully server-rendered and readable without JavaScript; GSAP is loaded
 * on the client after hydration, and skipped entirely for reduced-motion visitors.
 * Cleanup only reverts this component's own tweens and triggers.
 */
export function ParallaxScrolling({
  background,
  foreground,
  title,
  eyebrow,
  children,
  className,
}: ParallaxScrollingProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let revert: (() => void) | undefined;
    let cancelled = false;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: element,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.4,
            },
          });
          // Each layer travels a different distance, so they separate in depth.
          timeline
            .fromTo("[data-parallax-layer='sky']", { yPercent: -10 }, { yPercent: 10 }, 0)
            .fromTo("[data-parallax-layer='title']", { yPercent: -70 }, { yPercent: 110 }, 0)
            .fromTo("[data-parallax-layer='front']", { yPercent: 0 }, { yPercent: 4 }, 0);
        }, element);
        revert = () => ctx.revert();
      },
      // If GSAP fails to load, the band simply stays static.
      () => undefined,
    );

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return (
    <div ref={root} className={cn("relative", className)}>
      <div className="relative isolate aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-sky-100 sm:aspect-[16/10] sm:rounded-[2.25rem] lg:aspect-[16/9]">
        <img
          src={background}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          data-parallax-layer="sky"
          className="absolute inset-x-0 -inset-y-[15%] h-[130%] w-full object-cover will-change-transform"
        />
        <div
          data-parallax-layer="title"
          // The foreground photo's open sky is on its left, so on wider screens the title
          // sits in that left part instead of the centre.
          className="absolute inset-x-0 top-[6%] px-6 text-center will-change-transform sm:right-auto sm:w-[44%] sm:pl-[5%] sm:text-left"
        >
          {eyebrow && (
            <p className="mb-2 font-display text-xs font-bold tracking-[0.18em] text-ink/70 uppercase sm:text-sm">
              {eyebrow}
            </p>
          )}
          <h2 className="mx-auto max-w-[14ch] font-display text-[clamp(2.4rem,1rem+6.5vw,7.5rem)] leading-[0.92] sm:mx-0 sm:max-w-[9ch] sm:text-[clamp(2rem,0.4rem+3.7vw,5rem)] font-extrabold tracking-[-0.045em] text-balance text-ink">
            {title}
          </h2>
        </div>
        <img
          src={foreground.src}
          alt={foreground.alt ?? ""}
          loading="lazy"
          decoding="async"
          data-parallax-layer="front"
          // Anchored to the bottom and a little oversized, so the building always reaches the
          // top edge while the layer drifts. On phones only the photo's left (sky) side shows.
          className="absolute -bottom-[4%] -left-[13%] h-auto w-[250%] max-w-none will-change-transform sm:left-1/2 sm:w-[122%] sm:-translate-x-1/2 lg:w-[110%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-ink/45 to-transparent"
        />
      </div>
      {children}
    </div>
  );
}
