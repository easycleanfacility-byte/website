import { useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  MapPin,
  MapPinned,
  Phone,
  Shirt,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { applyHref, applyHrefFor } from "./careers-apply";
import { company } from "./content";
import { photos } from "./imagery";
import { careerSteps, careersContent } from "./page-content/directories";
import {
  jobDepartments,
  jobOpenings,
  type JobDepartment,
  type JobOpening,
} from "./page-content/jobs";
import { DetailFaqs } from "./PageVisuals";
import { SectionTag } from "./Sections";

const benefits = [
  {
    icon: ShieldCheck,
    title: "PF & ESIC",
    text: "ECFS is registered for PF and ESIC and manages statutory contributions for its workforce.",
  },
  {
    icon: GraduationCap,
    title: "Structured training",
    text: "Training on methods, equipment and safety before you are placed at a client site.",
  },
  {
    icon: Shirt,
    title: "Uniform & materials",
    text: "You are deployed with a uniform and the materials the job needs.",
  },
  {
    icon: ClipboardCheck,
    title: "Supervisor support",
    text: "Work alongside a site supervisor with daily checklists and quality audits.",
  },
  {
    icon: TrendingUp,
    title: "Room to grow",
    text: "Build experience across sites and take on more responsibility over time.",
  },
  {
    icon: MapPinned,
    title: "Openings across India",
    text: "Offices in Ahmedabad and Bhubaneswar, with sites across India.",
  },
] as const;

function Intro() {
  return (
    <section className="py-16 md:py-24">
      <div className="site-wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="reveal">
          <SectionTag>We’re hiring</SectionTag>
          <h2 className="section-title">Build a steady career in facility management.</h2>
          <div className="mt-6 grid gap-4 text-base leading-relaxed text-foreground/80">
            {careersContent.overview.slice(0, 2).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <img
          src={photos.training.url}
          alt={photos.training.alt}
          width={826}
          height={620}
          loading="lazy"
          decoding="async"
          className="reveal aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
          data-reveal="right"
        />
      </div>
    </section>
  );
}

function Benefits() {
  return (
    <section id="benefits" className="pt-16 md:pt-24">
      <div className="site-wrap">
        <div className="reveal mb-10 max-w-2xl">
          <SectionTag>Why ECFS</SectionTag>
          <h2 className="section-title">Why work with us.</h2>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card-lift reveal p-6">
              <span className="icon-chip mb-5 size-12 rounded-2xl">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function JobMeta({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground/75">
      <Icon size={13} aria-hidden="true" className="text-deep-aqua" />
      {children}
    </span>
  );
}

function JobCard({ job }: { job: JobOpening }) {
  // A heading cannot live inside <summary> (its button role hides it), so the
  // title stays a real <h3> and a separate button toggles the details.
  const [open, setOpen] = useState(false);
  const panelId = `job-${job.slug}-details`;
  return (
    <li>
      <article
        id={`job-${job.slug}`}
        className={`scroll-mt-28 rounded-2xl border bg-card text-foreground transition-shadow ${open ? "shadow-lift" : "shadow-soft"}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[.12em] text-deep-aqua uppercase">
              {job.department}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold md:text-xl">{job.title}</h3>
            <p className="mt-3 flex flex-wrap gap-2">
              <JobMeta icon={MapPin}>{job.location}</JobMeta>
              <JobMeta icon={Clock3}>{job.type}</JobMeta>
              <JobMeta icon={BriefcaseBusiness}>{job.experience}</JobMeta>
            </p>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen(!open)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-bold text-deep-aqua"
          >
            {open ? "Hide details" : "View details"}
            <span className="sr-only">: {job.title}</span>
            <span
              className={`grid size-9 place-items-center rounded-full bg-secondary transition-transform ${open ? "rotate-180" : ""}`}
            >
              <ChevronDown size={18} aria-hidden="true" />
            </span>
          </button>
        </div>
        <div id={panelId} hidden={!open} className="border-t px-5 pt-5 pb-6 md:px-6">
          <p className="leading-relaxed text-foreground/80">{job.summary}</p>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {(
              [
                ["What you’ll do", job.responsibilities],
                ["What we’re looking for", job.requirements],
              ] as const
            ).map(([heading, items]) => (
              <div key={heading}>
                <h4 className="text-sm font-bold">{heading}</h4>
                <ul className="mt-2 grid gap-2 text-sm leading-relaxed text-muted-foreground">
                  {items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-aqua" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <a href={applyHrefFor(job)} className="btn-pill btn-primary mt-6 w-fit">
            Apply for this role <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only">: {job.title}</span>
          </a>
        </div>
      </article>
    </li>
  );
}

function Openings() {
  const [filter, setFilter] = useState<JobDepartment | "All">("All");
  const shown = filter === "All" ? jobOpenings : jobOpenings.filter((j) => j.department === filter);
  const filters: [JobDepartment | "All", number][] = [
    ["All", jobOpenings.length],
    ...jobDepartments.map((d): [JobDepartment, number] => [
      d,
      jobOpenings.filter((j) => j.department === d).length,
    ]),
  ];
  return (
    <section id="openings" className="scroll-mt-24 px-2 py-8 sm:px-3">
      <div className="brand-panel relative mx-auto max-w-[110rem] overflow-hidden rounded-[1.75rem] py-16 text-on-ink sm:rounded-[2.25rem] md:py-20">
        <div className="site-wrap relative">
          <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <SectionTag tone="dark">Current openings</SectionTag>
              <h2 className="section-title">Find your role at ECFS.</h2>
              <p className="mt-4 text-on-ink/75">
                {jobOpenings.length} open positions across management, corporate and site teams.
                Don’t see your role? Send your CV anyway and we’ll keep it on file.
              </p>
            </div>
            <a href={applyHref} className="btn-pill btn-light">
              Send a general application <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div
            role="group"
            aria-label="Filter openings by team"
            className="mb-6 flex flex-wrap gap-2"
          >
            {filters.map(([name, count]) => (
              <button
                key={name}
                type="button"
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
                className="rounded-full border border-on-ink/25 px-4 py-2 text-sm font-semibold text-on-ink/85 transition-colors hover:bg-on-ink/10 aria-pressed:border-on-ink aria-pressed:bg-on-ink aria-pressed:text-ink"
              >
                {name} <span className="opacity-60">({count})</span>
              </button>
            ))}
          </div>
          <ul className="grid gap-3" aria-live="polite">
            {shown.map((job) => (
              <JobCard key={job.slug} job={job} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function HowToApply() {
  return (
    <section id="apply" className="py-16 md:py-24">
      <div className="site-wrap">
        <div className="reveal mb-12 max-w-2xl">
          <SectionTag>How to apply</SectionTag>
          <h2 className="section-title">From application to your first shift.</h2>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {careerSteps.map(([name, text], i) => (
            <li key={name} className="card-lift reveal relative p-6">
              <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-aqua to-aqua-hot font-display text-lg font-extrabold text-on-ink shadow-soft">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-lg font-bold">{name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
        <div className="card-lift reveal mt-8 flex flex-wrap items-center justify-between gap-6 p-7 md:p-9">
          <div className="max-w-xl">
            <h3 className="font-display text-2xl font-bold">Ready to apply?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
              Email your CV to{" "}
              <a href={applyHref} className="font-semibold text-deep-aqua hover:underline">
                {company.email}
              </a>{" "}
              with your preferred role and city. The team reviews each CV against current site
              requirements.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={applyHref} className="btn-pill btn-primary">
              Email your CV <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a href={`tel:${company.tel}`} className="btn-pill btn-outline">
              <Phone size={16} aria-hidden="true" /> {company.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Body of the Careers page, rendered below its masthead on the existing /careers detail URL. */
export function CareersBody() {
  return (
    <>
      <Intro />
      <Openings />
      <Benefits />
      <HowToApply />
      <DetailFaqs title="Careers FAQs" faqs={careersContent.faqs} />
    </>
  );
}
