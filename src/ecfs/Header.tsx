import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { areas, company, industries, secondary, services } from "./content";
import { brand } from "./imagery";

export function Brand({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      to="/"
      className={`flex shrink-0 items-center ${onDark ? "w-fit rounded-2xl bg-white px-4 py-3" : ""}`}
      aria-label="Easy Clean Facility Services home"
    >
      <img
        width={440}
        height={174}
        src={brand.logo.url}
        alt={brand.logo.alt}
        decoding="async"
        className={onDark ? "h-16 w-auto" : "h-11 w-auto sm:h-12"}
      />
    </Link>
  );
}

type MenuLink =
  | {
      label: string;
      to: "/" | "/about" | "/faq" | "/glossary" | "/blog" | "/contact";
      hash?: string;
      text?: string;
    }
  | { label: string; to: "/$page"; params: { page: string }; text?: string };

type MenuGroup = { title: string; links: MenuLink[] };

type MegaMenu = {
  id: string;
  label: string;
  overview: { to: "/services" | "/industries" | "/about"; label: string };
  groups: MenuGroup[];
  /** Detail slugs that should mark this menu as the current section. */
  slugs: string[];
};

const page = (slug: string, label: string, text?: string): MenuLink => ({
  label,
  to: "/$page",
  params: { page: slug },
  ...(text ? { text } : {}),
});

// Built on each render so menu labels follow admin edits to service and industry names.
const buildMenus = (): MegaMenu[] => [
  {
    id: "services",
    label: "Services",
    overview: { to: "/services", label: "All services" },
    groups: [
      {
        title: "Core services",
        links: services.map((s) => page(s.slug, s.name, s.category)),
      },
      {
        title: "Specialist services",
        links: secondary.map((s) => page(s.slug, s.name)),
      },
      {
        title: "Service areas",
        links: areas.map((s) => page(s.slug, s.name)),
      },
    ],
    slugs: [...services, ...secondary, ...areas].map((s) => s.slug),
  },
  {
    id: "industries",
    label: "Industries",
    overview: { to: "/industries", label: "All industries" },
    groups: [{ title: "Sectors we serve", links: industries.map((s) => page(s.slug, s.name)) }],
    slugs: industries.map((s) => s.slug),
  },
  {
    id: "about",
    label: "About Us",
    overview: { to: "/about", label: "About ECFS" },
    groups: [
      {
        title: "Company",
        links: [
          { label: "Who we are", to: "/about", text: "Our story and how we work" },
          {
            label: "Mission & vision",
            to: "/about",
            hash: "mission",
            text: "What we stand for",
          },
          {
            label: "Leadership",
            to: "/about",
            hash: "managing-director",
            text: "From the Managing Director",
          },
          page("careers", "Careers", "Join our site and operations teams"),
        ],
      },
      {
        title: "Resources",
        links: [
          { label: "Insights & blog", to: "/blog", text: "Guides for facility teams" },
          { label: "FAQs", to: "/faq", text: "Pricing, compliance and onboarding" },
          { label: "Glossary", to: "/glossary", text: "Facility management terms explained" },
        ],
      },
    ],
    slugs: [],
  },
];

const plainLinks = [
  { label: "Careers", to: "/$page", params: { page: "careers" } },
  { label: "Contact", to: "/contact" },
] as const;

function MenuItemLink({
  link,
  onNavigate,
  compact = false,
}: {
  link: MenuLink;
  onNavigate: () => void;
  compact?: boolean;
}) {
  const className =
    "group/link flex flex-col rounded-xl px-3 py-2.5 transition-colors hover:bg-secondary focus-visible:bg-secondary aria-[current=page]:bg-secondary";
  const body = (
    <>
      <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground group-hover/link:text-deep-aqua">
        {link.label}
        <ArrowRight
          size={14}
          aria-hidden="true"
          className="-translate-x-1 opacity-0 transition group-hover/link:translate-x-0 group-hover/link:opacity-100"
        />
      </span>
      {link.text && !compact && (
        <span className="mt-0.5 text-xs text-muted-foreground">{link.text}</span>
      )}
    </>
  );
  if (link.to === "/$page") {
    return (
      <Link to="/$page" params={link.params} className={className} onClick={onNavigate}>
        {body}
      </Link>
    );
  }
  return (
    <Link
      to={link.to}
      {...("hash" in link && link.hash ? { hash: link.hash } : {})}
      activeOptions={{ exact: true, includeHash: true }}
      className={className}
      onClick={onNavigate}
    >
      {body}
    </Link>
  );
}

function UtilityBar() {
  return (
    <div className="utility-bar hidden bg-ink text-on-ink md:block">
      <div className="site-wrap flex h-10 items-center justify-between gap-6 text-xs">
        <ul className="flex items-center gap-6 text-on-ink/80">
          <li>
            <a
              href={`tel:${company.tel}`}
              className="flex items-center gap-1.5 transition-colors hover:text-on-ink"
            >
              <Phone size={13} aria-hidden="true" /> {company.phone}
            </a>
          </li>
          <li>
            <a
              href={`mailto:${company.email}`}
              className="flex items-center gap-1.5 transition-colors hover:text-on-ink"
            >
              <Mail size={13} aria-hidden="true" /> {company.email}
            </a>
          </li>
        </ul>
        <ul className="flex items-center gap-5 font-semibold text-on-ink/80">
          <li className="hidden items-center gap-1.5 xl:flex">
            <MapPin size={13} aria-hidden="true" /> Ahmedabad · Bhubaneswar
          </li>
          <li>
            <Link
              to="/$page"
              params={{ page: "careers" }}
              className="transition-colors hover:text-on-ink"
            >
              Careers
            </Link>
          </li>
          <li>
            <Link to="/faq" className="transition-colors hover:text-on-ink">
              FAQs
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

function DesktopNav() {
  const [open, setOpen] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const baseId = useId();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      document.getElementById(`${baseId}-${open}-trigger`)?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, baseId]);

  // A click on a menu that hover opened (or a tap, which emulates hover first)
  // "pins" it open instead of closing it; only a click on a pinned menu closes it.
  const openedBy = useRef<"hover" | "click">("click");
  const hoverOpen = (id: string) => {
    window.clearTimeout(closeTimer.current);
    if (open !== id) openedBy.current = "hover";
    setOpen(id);
  };
  const toggle = (id: string) => {
    if (open === id && openedBy.current === "hover") {
      openedBy.current = "click";
      return;
    }
    openedBy.current = "click";
    setOpen(open === id ? null : id);
  };
  const hoverClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 150);
  };
  const close = () => setOpen(null);
  const slug = pathname.replace(/^\//, "");

  return (
    <nav
      ref={navRef}
      aria-label="Main navigation"
      className="hidden h-full items-stretch lg:flex"
      onMouseLeave={hoverClose}
    >
      <ul className="flex h-full items-stretch">
        {buildMenus().map((menu) => {
          const isOpen = open === menu.id;
          const current = pathname === menu.overview.to || menu.slugs.includes(slug);
          const panelId = `${baseId}-${menu.id}-panel`;
          return (
            <li
              key={menu.id}
              className="flex items-stretch"
              onMouseEnter={() => hoverOpen(menu.id)}
            >
              <button
                type="button"
                id={`${baseId}-${menu.id}-trigger`}
                aria-expanded={isOpen}
                aria-controls={panelId}
                data-current={current || undefined}
                onClick={() => toggle(menu.id)}
                className="nav-trigger relative flex items-center gap-1 px-3 text-sm font-semibold text-foreground/80 transition-colors hover:text-deep-aqua aria-expanded:text-deep-aqua data-current:text-deep-aqua xl:px-4"
              >
                {menu.label}
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              <div
                id={panelId}
                hidden={!isOpen}
                className="absolute inset-x-0 top-full border-t border-border/70 bg-card shadow-lift animate-in fade-in slide-in-from-top-1"
                onMouseEnter={() => hoverOpen(menu.id)}
              >
                <div className="site-wrap grid gap-8 py-8 lg:grid-cols-[14rem_1fr]">
                  <div className="border-r border-border/70 pr-8">
                    <p className="eyebrow mb-3">{menu.label}</p>
                    <Link
                      to={menu.overview.to}
                      onClick={close}
                      className="group/ov flex items-center gap-2 font-display text-xl font-bold text-foreground hover:text-deep-aqua"
                    >
                      {menu.overview.label}
                      <ArrowRight
                        size={18}
                        aria-hidden="true"
                        className="transition-transform group-hover/ov:translate-x-1"
                      />
                    </Link>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      Facility services across {company.coverage.country}, delivered by trained,
                      verified teams under one accountable contract.
                    </p>
                  </div>
                  <div
                    className={`grid gap-6 ${menu.groups.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}
                  >
                    {menu.groups.map((group) => (
                      <div
                        key={group.title}
                        className={menu.groups.length === 1 ? "lg:col-span-2" : ""}
                      >
                        <p className="mb-2 px-3 text-xs font-bold tracking-[.12em] text-muted-foreground uppercase">
                          {group.title}
                        </p>
                        <ul
                          className={`grid gap-0.5 ${menu.groups.length === 1 ? "sm:grid-cols-2 xl:grid-cols-3" : ""}`}
                        >
                          {group.links.map((link) => (
                            <li key={link.label}>
                              <MenuItemLink link={link} onNavigate={close} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
        {plainLinks.map(({ label, ...link }) => (
          <li key={label} className="flex items-stretch">
            <Link
              {...link}
              className="nav-trigger relative flex items-center px-3 text-sm font-semibold text-foreground/80 transition-colors hover:text-deep-aqua aria-[current=page]:text-deep-aqua xl:px-4"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileNav() {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Collapse the menu and any expanded section, so it reopens in its default state.
  const close = () => {
    const menu = detailsRef.current;
    menu?.removeAttribute("open");
    menu?.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"));
  };
  useEffect(close, [pathname]);

  return (
    <details ref={detailsRef} className="group lg:hidden">
      <summary
        className="grid size-11 cursor-pointer list-none place-items-center rounded-xl border border-border/80 text-ink transition-colors hover:bg-secondary [&::-webkit-details-marker]:hidden"
        aria-label="Menu"
      >
        <Menu size={20} aria-hidden="true" className="group-open:hidden" />
        <X size={20} aria-hidden="true" className="hidden group-open:block" />
      </summary>
      <nav
        aria-label="Mobile navigation"
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain md:max-h-[calc(100dvh-7rem)] border-t border-border/70 bg-card shadow-lift"
      >
        <ul className="site-wrap divide-y divide-border/70 py-2">
          {buildMenus().map((menu) => (
            <li key={menu.id}>
              <details className="group/sub">
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {menu.label}
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="text-muted-foreground transition-transform group-open/sub:rotate-180"
                  />
                </summary>
                <div className="grid gap-4 pb-4">
                  <Link
                    to={menu.overview.to}
                    onClick={close}
                    className="flex items-center gap-2 rounded-xl bg-secondary px-3 py-2.5 text-sm font-bold text-deep-aqua"
                  >
                    {menu.overview.label} <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  {menu.groups.map((group) => (
                    <div key={group.title}>
                      <p className="mb-1 px-3 text-xs font-bold tracking-[.12em] text-muted-foreground uppercase">
                        {group.title}
                      </p>
                      <ul className="grid sm:grid-cols-2">
                        {group.links.map((link) => (
                          <li key={link.label}>
                            <MenuItemLink link={link} onNavigate={close} compact />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            </li>
          ))}
          {plainLinks.map(({ label, ...link }) => (
            <li key={label}>
              <Link
                {...link}
                onClick={close}
                className="flex items-center justify-between py-4 font-semibold aria-[current=page]:text-deep-aqua"
              >
                {label}
                <ArrowRight size={16} aria-hidden="true" className="text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="site-wrap grid gap-2 border-t border-border/70 py-4 sm:grid-cols-2">
          <Link to="/contact" onClick={close} className="btn-pill btn-primary w-full">
            Free Site Assessment <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <a href={`tel:${company.tel}`} className="btn-pill btn-outline w-full">
            <Phone size={16} aria-hidden="true" /> {company.phone}
          </a>
        </div>
      </nav>
    </details>
  );
}

export function Header() {
  return (
    <header className="site-header sticky top-0 z-50">
      {/* Every page's <main> carries id="main". */}
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-60 focus:rounded-xl focus:bg-card focus:p-3 focus:font-bold focus:shadow-soft"
        href="#main"
      >
        Skip to content
      </a>
      <UtilityBar />
      <div className="header-bar relative border-b border-border/70 bg-card/95 backdrop-blur-xl">
        <div className="site-wrap flex h-[4.5rem] items-stretch justify-between gap-4">
          <div className="flex items-center">
            <Brand />
          </div>
          <DesktopNav />
          <div className="flex items-center gap-2">
            <a
              href={`tel:${company.tel}`}
              className="hidden size-11 place-items-center rounded-xl border border-border/80 text-deep-aqua transition-colors hover:bg-secondary md:grid lg:hidden"
              aria-label={`Call ${company.phone}`}
            >
              <Phone size={18} aria-hidden="true" />
            </a>
            <Link
              to="/contact"
              className="btn-pill btn-primary hidden min-h-11 px-5 sm:inline-flex"
            >
              Free Site Assessment <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
