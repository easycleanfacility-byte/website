import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Compass, Gem, Layers3, ShieldCheck, Target, UsersRound } from "lucide-react";
import { company, companyProfile } from "./content";
import { keyFacts } from "./facts";
import { photos } from "./imagery";
import { yearsOperating } from "./proof";
import { SectionTag } from "./Sections";

const highlights = [
  {
    icon: UsersRound,
    title: "Trained & verified people",
    text: "Every team member is screened, background-checked and trained before deployment.",
  },
  {
    icon: Layers3,
    title: "One accountable contract",
    text: "Housekeeping, cleaning, pest control and manpower with one contact and one invoice.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance built in",
    text: "PF, ESIC and GST compliance handled on every deployment.",
  },
] as const;

/** "Who we are": company story, photo with years badge, and three highlights. */
export function WhoWeAre() {
  return (
    <section id="who-we-are" className="py-16 md:py-24">
      <div className="site-wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="reveal relative" data-reveal="left">
          <img
            src={photos.cleaning.url}
            alt={photos.cleaning.alt}
            width={826}
            height={620}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
          />
          <div className="absolute -bottom-6 left-6 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-aqua to-aqua-hot px-6 py-5 text-on-ink shadow-lift sm:left-auto sm:-right-4">
            <span className="font-display text-5xl leading-none font-extrabold">
              {yearsOperating}+
            </span>
            <span className="text-sm leading-tight font-bold">
              Years of
              <br />
              experience
            </span>
          </div>
        </div>
        <div className="reveal pt-6 lg:pt-0">
          <SectionTag>Who we are</SectionTag>
          <h2 className="section-title">Built on trained people and clear accountability.</h2>
          <div className="mt-6 grid gap-4 text-base leading-relaxed text-foreground/80">
            <p>
              {company.name} ({company.legal}) was incorporated in {company.since} to give
              organisations one accountable partner for keeping their premises clean, safe and
              running. We manage housekeeping, cleaning, pest control and trained manpower for
              offices, factories, hospitals, campuses and residential societies across{" "}
              {company.coverage.country}.
            </p>
            <p>
              Our head office in Prahladnagar, Ahmedabad coordinates sites across Gujarat, and our
              regional office in Bhubaneswar supports clients in Odisha. Every deployment runs under
              a named site supervisor, with daily checklists, quality audits and monthly reviews.
            </p>
          </div>
        </div>
      </div>
      <ul className="site-wrap mt-14 grid gap-4 md:mt-20 md:grid-cols-3">
        {highlights.map(({ icon: Icon, title, text }) => (
          <li key={title} className="card-lift reveal flex gap-4 p-6">
            <span className="icon-chip size-12 shrink-0 rounded-2xl">
              <Icon size={22} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Mission, vision and values on the brand panel. */
export function MissionVision() {
  const cards = [
    { icon: Target, title: "Our mission", text: companyProfile.mission },
    { icon: Compass, title: "Our vision", text: companyProfile.vision },
    {
      icon: Gem,
      title: "Our values",
      text: `${companyProfile.values.join(" · ")}. Consistent standards on every site, every shift.`,
    },
  ];
  return (
    <section id="mission" className="scroll-mt-28 px-2 py-8 sm:px-3">
      <div className="brand-panel relative mx-auto max-w-[110rem] overflow-hidden rounded-[1.75rem] py-16 text-on-ink sm:rounded-[2.25rem] md:py-20">
        <div
          aria-hidden="true"
          className="drift pointer-events-none absolute -top-40 -right-32 size-[30rem] rounded-full bg-aqua-hot/20 blur-3xl"
        />
        <div className="site-wrap relative">
          <div className="reveal mb-10 max-w-2xl">
            <SectionTag tone="dark">Mission &amp; vision</SectionTag>
            <h2 className="section-title">What we stand for.</h2>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {cards.map(({ icon: Icon, title, text }) => (
              <li key={title} className="glass reveal rounded-2xl p-6 md:p-7">
                <span className="mb-5 grid size-12 place-items-center rounded-xl bg-on-ink/12 text-accent-on-ink">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-relaxed text-on-ink/80">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Quotable fact sheet (shares its data with llms.txt). */
export function KeyFacts() {
  return (
    <section id="key-facts" className="site-wrap scroll-mt-28 py-16 md:py-20">
      <div className="reveal mb-8 max-w-2xl">
        <SectionTag>Key facts</SectionTag>
        <h2 className="section-title">ECFS at a glance.</h2>
      </div>
      <dl className="card-lift reveal grid overflow-hidden sm:grid-cols-2">
        {keyFacts.map((f) => (
          <div key={f.label} className="border-b border-border/70 p-5 sm:odd:border-r md:p-6">
            <dt className="text-xs font-bold tracking-[.12em] text-deep-aqua uppercase">
              {f.label}
            </dt>
            <dd className="mt-1.5 leading-relaxed text-foreground/85">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Invitation to the Careers page. */
export function HiringBand() {
  return (
    <section className="py-16 md:py-20">
      <div className="site-wrap">
        <div className="card-lift reveal grid items-center gap-8 overflow-hidden md:grid-cols-[1.2fr_.8fr]">
          <div className="p-7 md:p-10">
            <SectionTag>Careers</SectionTag>
            <h2 className="section-title">We’re hiring across our sites.</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
              Housekeeping, cleaning, supervisory and operations roles, with structured training, PF
              and ESIC.
            </p>
            <Link
              to="/$page"
              params={{ page: "careers" }}
              className="btn-pill btn-primary mt-7 w-fit"
            >
              See careers at ECFS <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <img
            src={photos.supervision.url}
            alt={photos.supervision.alt}
            width={826}
            height={460}
            loading="lazy"
            decoding="async"
            className="hidden size-full min-h-64 object-cover md:block"
          />
        </div>
      </div>
    </section>
  );
}
