import { Fragment } from "react";
import { delay } from "./motion";
import { SmartVideo } from "./Media";
import { useVideoLightbox } from "./useVideoLightbox";
import { clips } from "./videos";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Play } from "lucide-react";
import { company, homeCopy, trust } from "./content";
import { heroDefault, photos } from "./imagery";

export function Hero() {
  const video = useVideoLightbox();
  // Serve responsive variants only for the built-in hero; an admin-swapped image is one file.
  const isDefaultHero = photos.hero.url === heroDefault.url;
  return (
    <div className="px-2 pt-2 sm:px-3 sm:pt-3">
      <section
        id="top"
        className="photo-hero relative isolate mx-auto flex max-w-[110rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-ink text-on-ink sm:rounded-[2.25rem]"
      >
        <div className="absolute inset-0 -z-20 overflow-hidden">
          <img
            src={photos.hero.url}
            alt={photos.hero.alt}
            {...(isDefaultHero && { srcSet: heroDefault.srcSet, sizes: heroDefault.sizes })}
            width={1920}
            height={1084}
            fetchPriority="high"
            data-parallax="0.12"
            className="hero-media size-full object-cover"
          />
          <SmartVideo
            src={clips.ambient.src}
            defer
            parallax="0.12"
            className="hero-media absolute inset-0 size-full object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="drift pointer-events-none absolute -top-32 -right-24 -z-10 size-[28rem] rounded-full bg-aqua-hot/25 blur-3xl"
        />
        <div className="site-wrap pt-24 pb-6 md:pt-32 md:pb-10">
          <p
            className="hero-in glass mb-6 inline-flex items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-xs font-semibold sm:text-sm"
            style={delay(80)}
          >
            <span className="rounded-full bg-aqua px-2.5 py-0.5 text-[.7rem] font-bold text-on-ink">
              Since {company.since}
            </span>
            Facility services · {company.coverage.label}
          </p>
          <h1 className="hero-title max-w-[15ch] text-balance">
            {homeCopy.heroHeading.split(" ").map((word, i) => (
              <Fragment key={`${word}-${i}`}>
                {i > 0 && " "}
                <span className="hero-word">
                  <span style={delay(220 + i * 95)}>{word}</span>
                </span>
              </Fragment>
            ))}
          </h1>
          <p
            className="hero-in mt-5 max-w-[34rem] text-base leading-relaxed text-on-ink/85 sm:text-lg"
            style={delay(700)}
          >
            {homeCopy.heroIntro}
          </p>
          <div className="hero-in mt-8 flex flex-wrap items-center gap-3" style={delay(850)}>
            <Link to="/contact" className="btn-pill btn-light">
              {homeCopy.heroButton} <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="btn-pill btn-ghost-light"
              onClick={() => video.open(0)}
            >
              <Play size={15} className="fill-current" aria-hidden="true" />{" "}
              {homeCopy.heroVideoButton}
            </button>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-2 sm:gap-3 md:mt-14 lg:grid-cols-4">
            {trust.map(({ icon: Icon, top, low }, i) => (
              <li
                key={top}
                style={delay(1000 + i * 90)}
                className="hero-in glass flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-on-ink/20 sm:p-4"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-on-ink/15">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <strong className="block font-display text-sm font-bold sm:text-[.95rem]">
                    {top}
                  </strong>
                  <span className="text-xs text-on-ink/70">{low}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {video.element}
    </div>
  );
}
