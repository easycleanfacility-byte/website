import { ArrowUpRight, Quote, Star } from "lucide-react";
import { homeCopy } from "./content";
import { SectionTag } from "./Sections";
import { clientLogos, googleRating, testimonials } from "./testimonials.ts";

export function ClientLogoMarquee() {
  if (clientLogos.length === 0) return null;
  const loop = [...clientLogos, ...clientLogos];
  return (
    <section aria-label="Our clients" className="py-10 md:py-14">
      <p className="reveal mb-7 text-center text-sm font-semibold text-muted-foreground">
        {homeCopy.logosLine}
      </p>
      <div className="logo-marquee overflow-hidden">
        <ul
          className="logo-marquee-track flex w-max items-center gap-14 pr-14"
          style={{ animationDuration: `${Math.max(28, clientLogos.length * 4)}s` }}
        >
          {loop.map((logo, i) => (
            <li
              key={`${logo.name}-${i}`}
              aria-hidden={i >= clientLogos.length}
              className="shrink-0"
            >
              {logo.image ? (
                <img
                  src={logo.image}
                  alt={logo.alt ?? `${logo.name} logo`}
                  width={160}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  className={`h-9 w-auto max-w-[150px] object-contain transition ${
                    logo.mono
                      ? "opacity-45 brightness-0 hover:opacity-80"
                      : "opacity-55 grayscale hover:opacity-100 hover:grayscale-0"
                  }`}
                />
              ) : (
                <span className="font-display text-base font-semibold whitespace-nowrap text-muted-foreground/80">
                  {logo.name}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function initials(text: string) {
  return text
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section id="testimonials" className="pb-16 md:pb-24">
      <div className="site-wrap">
        <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-12">
          <div className="max-w-2xl">
            <SectionTag>Google reviews</SectionTag>
            <h2 className="section-title">{homeCopy.testimonialsTitle}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{homeCopy.testimonialsNote}</p>
          </div>
          <a
            href={googleRating.url}
            target="_blank"
            rel="noopener noreferrer"
            className="card-lift inline-flex items-center gap-3 rounded-2xl px-5 py-3"
          >
            <span className="flex items-center gap-1 text-amber-500" aria-hidden="true">
              <Star size={18} className="fill-current" />
            </span>
            <span>
              <span className="block font-display text-lg font-extrabold leading-tight">
                {googleRating.rating} out of 5
              </span>
              <span className="text-xs text-muted-foreground">
                {googleRating.count} Google reviews · {googleRating.asOf}
              </span>
            </span>
            <ArrowUpRight size={16} aria-hidden="true" className="text-deep-aqua" />
            <span className="sr-only">(opens Google Maps in a new tab)</span>
          </a>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <figure
              key={t.name}
              data-tilt
              className={`reveal relative flex flex-col rounded-3xl p-7 ${
                i === 1 ? "brand-panel text-on-ink shadow-lift" : "card-lift"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <span
                  className={`grid size-11 place-items-center rounded-xl ${i === 1 ? "bg-on-ink/15" : "icon-chip"}`}
                >
                  <Quote size={20} aria-hidden="true" />
                </span>
                <span
                  role="img"
                  aria-label={`Rated ${t.rating} out of 5`}
                  className="flex gap-0.5 text-amber-400"
                >
                  {Array.from({ length: t.rating }, (_, star) => (
                    <Star key={star} size={16} className="fill-current" aria-hidden="true" />
                  ))}
                </span>
              </div>
              <blockquote
                className={`mt-6 flex-1 text-base leading-relaxed font-medium ${i === 1 ? "text-on-ink/90" : "text-foreground/85"}`}
              >
                “{t.quote}”
              </blockquote>
              <figcaption
                className={`mt-7 flex items-center gap-3 border-t pt-5 ${i === 1 ? "border-on-ink/15" : ""}`}
              >
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold ${i === 1 ? "bg-on-ink text-ink" : "bg-gradient-to-br from-aqua to-aqua-hot text-on-ink"}`}
                  aria-hidden="true"
                >
                  {initials(t.name)}
                </span>
                <span>
                  <span className="block font-bold">{t.name}</span>
                  <span
                    className={`text-xs ${i === 1 ? "text-on-ink/70" : "text-muted-foreground"}`}
                  >
                    {t.context} · Google review
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
