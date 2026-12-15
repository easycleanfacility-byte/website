import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Clock3,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { areas, company, services, siteYear } from "./content";
import { whatsappHref } from "./enquiry";
import { Brand } from "./Header";
import { ScrollEffects } from "./ScrollEffects";

export { Brand, Header } from "./Header";

const socialIcons: Record<string, LucideIcon> = { LinkedIn: Linkedin, Instagram, Facebook };

const navigation = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Industries", to: "/industries" },
  { label: "About", to: "/about" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
] as const;

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-bold tracking-[.12em] text-on-ink/70 uppercase">{title}</h2>
      <ul className="mt-4 grid gap-2.5 text-sm text-muted-on-ink">{children}</ul>
    </div>
  );
}

export function Footer() {
  // Bottom padding keeps the last footer lines clear of the fixed contact buttons:
  // the action bar on phones, the stacked Call/WhatsApp buttons from sm up.
  return (
    <footer className="relative overflow-hidden bg-ink pb-20 text-on-ink sm:pb-36">
      <div
        aria-hidden="true"
        className="drift-slow pointer-events-none absolute -top-40 -right-40 size-[32rem] rounded-full bg-aqua/25 blur-3xl"
      />
      <div className="site-wrap relative grid gap-12 pt-16 pb-12 lg:grid-cols-[1.4fr_2.6fr] lg:gap-16 lg:pt-20">
        <div>
          <Brand onDark />
          <p className="mt-6 max-w-80 text-sm leading-relaxed text-muted-on-ink">
            Integrated facility management, housekeeping, cleaning and manpower across{" "}
            {company.coverage.country} since {company.since}.
          </p>
          <div className="mt-6 grid gap-2.5 text-sm">
            <a
              href={`tel:${company.tel}`}
              className="glass flex w-fit items-center gap-2.5 rounded-full px-4 py-2.5 font-semibold transition-colors hover:bg-on-ink/20"
            >
              <Phone size={15} aria-hidden="true" /> {company.phone}
            </a>
            <a
              href={`mailto:${company.email}`}
              className="glass flex w-fit items-center gap-2.5 rounded-full px-4 py-2.5 font-semibold break-all transition-colors hover:bg-on-ink/20"
            >
              <Mail size={15} aria-hidden="true" /> {company.email}
            </a>
          </div>
          <ul className="mt-6 flex gap-2.5" aria-label="ECFS on social media">
            {company.socials.map(({ label, url }) => {
              const Icon = socialIcons[label] ?? ArrowUpRight;
              return (
                <li key={label}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass grid size-11 place-items-center rounded-full transition-colors hover:bg-on-ink/20"
                    aria-label={`ECFS on ${label} (opens in a new tab)`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          <FooterColumn title="Company">
            {navigation.map(({ label, ...link }) => (
              <li key={label}>
                <Link {...link} className="transition-colors hover:text-on-ink">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                className="transition-colors hover:text-on-ink"
                to="/$page"
                params={{ page: "careers" }}
              >
                Careers
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-on-ink" to="/faq">
                FAQs
              </Link>
            </li>
            <li>
              <Link className="transition-colors hover:text-on-ink" to="/glossary">
                Glossary
              </Link>
            </li>
          </FooterColumn>
          <FooterColumn title="Services">
            {services.map((s) => (
              <li key={s.slug}>
                <Link
                  className="transition-colors hover:text-on-ink"
                  to="/$page"
                  params={{ page: s.slug }}
                >
                  {s.short}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title="Service Areas">
            {areas.map((s) => (
              <li key={s.slug}>
                <Link
                  className="transition-colors hover:text-on-ink"
                  to="/$page"
                  params={{ page: s.slug }}
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <div>
            <h2 className="text-xs font-bold tracking-[.12em] text-on-ink/70 uppercase">Offices</h2>
            <address className="mt-4 grid gap-4 text-sm leading-relaxed text-muted-on-ink not-italic">
              <span className="flex gap-2">
                <MapPin size={15} className="mt-1 shrink-0 text-accent-on-ink" aria-hidden="true" />
                {company.head}
              </span>
              <span className="flex gap-2">
                <Clock3 size={15} className="mt-1 shrink-0 text-accent-on-ink" aria-hidden="true" />
                {company.hours.label}
              </span>
            </address>
          </div>
        </div>
      </div>
      <div className="relative border-t border-on-ink/10">
        <div className="site-wrap flex flex-wrap justify-between gap-4 py-6 text-xs text-muted-on-ink">
          <p>
            © {siteYear} {company.name} ({company.legal}) · CIN {company.cin} · GST {company.gst}
          </p>
          <div className="flex gap-5">
            <Link
              className="transition-colors hover:text-on-ink"
              to="/$page"
              params={{ page: "privacy-policy" }}
            >
              Privacy Policy
            </Link>
            <Link
              className="transition-colors hover:text-on-ink"
              to="/$page"
              params={{ page: "terms" }}
            >
              Terms
            </Link>
            <a className="transition-colors hover:text-on-ink" href="/sitemap.xml">
              Sitemap
            </a>
          </div>
        </div>
        <p className="site-wrap pb-6 text-center text-xs text-muted-on-ink/80">
          Designed &amp; Developed by:{" "}
          <a
            href="https://pattanaik.info/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold transition-colors hover:text-on-ink"
          >
            CP
          </a>
        </p>
      </div>
      <MobileActionBar />
      <FloatingContactButtons />
      <ScrollEffects />
    </footer>
  );
}

const floatingButton =
  "flex items-center gap-2 rounded-full py-3 pr-5 pl-4 font-bold text-white shadow-lift transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5";

/** Floating call and WhatsApp buttons for tablet and desktop (phones use the action bar). */
function FloatingContactButtons() {
  return (
    <div className="fixed right-5 bottom-5 z-40 hidden flex-col items-end gap-3 sm:flex print:hidden">
      <a
        href={`tel:${company.tel}`}
        className={`${floatingButton} bg-deep-aqua`}
        aria-label={`Call ECFS on ${company.phone}`}
      >
        <Phone size={20} aria-hidden="true" />
        <span aria-hidden="true">Call us</span>
      </a>
      <a
        href={whatsappHref()}
        target="_blank"
        rel="noopener noreferrer"
        className={`${floatingButton} bg-[#0F7B3F]`}
        aria-label="Chat with ECFS on WhatsApp (opens WhatsApp)"
      >
        <MessageCircle size={22} aria-hidden="true" />
        <span aria-hidden="true">WhatsApp us</span>
      </a>
    </div>
  );
}

/** Thumb-reachable call and quote actions on small screens. */
function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-2 sm:hidden">
      <div className="flex gap-2 rounded-full border bg-card/90 p-1.5 shadow-lift backdrop-blur-xl">
        <a href={`tel:${company.tel}`} className="btn-pill btn-outline min-h-11 flex-1 px-3">
          <Phone size={16} aria-hidden="true" /> Call
        </a>
        <a
          href={whatsappHref()}
          target="_blank"
          rel="noopener noreferrer"
          className="grid min-h-11 w-12 shrink-0 place-items-center rounded-full bg-[#0F7B3F] text-white"
          aria-label="Chat with ECFS on WhatsApp (opens WhatsApp)"
        >
          <MessageCircle size={20} aria-hidden="true" />
        </a>
        <Link to="/contact" className="btn-pill btn-primary min-h-11 flex-[1.6] px-3">
          Free assessment <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
