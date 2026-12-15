import {
  Building2,
  Sparkles,
  PanelsTopLeft,
  HardHat,
  ShieldCheck,
  UsersRound,
  Factory,
  HeartPulse,
  GraduationCap,
  Store,
  House,
  FlaskConical,
  ShoppingBag,
  Leaf,
  ClipboardCheck,
  Clock3,
  MapPinned,
  Layers3,
} from "lucide-react";

export const company = {
  name: "Easy Clean Facility Services",
  legal: "ECFS Private Limited",
  since: 2018,
  phone: "+91 77900 42133",
  tel: "+917790042133",
  email: "info@ecfsindia.com",
  cin: "U74999OR2018PTC028771",
  gst: "24AAFCE0317G1Z7",
  duns: "771535881",
  coverage: { label: "PAN India", country: "India" },
  head: "102, Dev Primi, Corporate Road, Prahladnagar, Ahmedabad, Gujarat 380051",
  regional: "EB-396, Stage 2, Laxmi Sagar, Brit Colony, Bhubaneswar, Odisha 751006",
  /** Office hours, shown on the site and published to search engines (both offices). */
  hours: {
    label: "Monday–Saturday, 9:30 am – 6:30 pm",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:30",
    closes: "18:30",
  },
  /** Official social accounts, shown as icons in the footer. Add verified links only. */
  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/company/easy-clean-facility/" },
    { label: "Instagram", url: "https://www.instagram.com/ecfs_india_official/" },
    { label: "Facebook", url: "https://www.facebook.com/easycleanfacility/" },
  ],
  /**
   * Every verified official profile (social accounts plus listings such as the Google
   * Business Profile). Published to search engines and AI tools as `sameAs` so they can
   * tie the listings to this site.
   */
  get profiles(): string[] {
    return [...this.socials.map((s) => s.url), "https://maps.google.com/?cid=3395533370727613864"];
  },
};
/** Build year: identical on server and client, so it never causes a hydration mismatch. */
export const siteYear = __BUILD_YEAR__;
export const yearsOperating = siteYear - company.since;
/** Mission, vision and values, shared by the About page and its summary lines. */
export const companyProfile = {
  mission:
    "Deliver quality services and lasting value for our clients, communities and principals.",
  vision: "Set the regional standard for integrated facility management.",
  values: ["Service", "Quality", "Value"],
} as const;
export const managingDirector = {
  name: "Mr. Prafulla Behera",
  role: "Managing Director",
  heading: "Leading with people, safety and service",
  bio: [
    "Mr. Prafulla Behera leads ECFS on a clear conviction: facilities run best when the people who look after them are well trained, well equipped and well supervised. That conviction shapes how ECFS recruits, trains and manages every housekeeping, cleaning and support team it deploys, with workplace safety and environmental responsibility built into each site’s daily routine.",
    "Under his leadership, ECFS has grown from its Ahmedabad headquarters and Bhubaneswar regional office into a trusted integrated facility management partner across India, delivering housekeeping, commercial cleaning, pest control, and manpower and payroll services for offices, factories, hospitals, schools, retail spaces and residential societies.",
    "His focus is long-term partnerships rather than one-off contracts: clear service standards, supervised checklists, full statutory compliance and responsive account management, so clients receive the same dependable quality month after month.",
  ],
  pillars: [
    [`${yearsOperating}+ years`, `Delivering facility services since ${company.since}`],
    ["People-first", "Trained, verified and supervised teams"],
    ["Quality-led", "Consistent standards on every site"],
  ],
} as const;
/**
 * Home page wording that isn't part of a list (hero, section headings). Editable in the
 * admin panel (Page content → Home page); these values are the defaults.
 */
export const homeCopy = {
  heroHeading: `Facility Management Services in ${company.coverage.country}`,
  heroIntro: `Housekeeping, cleaning, pest control and trained manpower across ${company.coverage.country}, delivered by verified teams under one accountable contract. Based in Ahmedabad.`,
  heroButton: "Get a free site assessment",
  heroVideoButton: "Watch our work",
  metaDescription: `Integrated facility management in ${company.coverage.country}: housekeeping, commercial cleaning, pest control and manpower from ECFS. Book a free site assessment.`,
  logosLine: "Trusted by facility teams across offices, plants and hospitals",
  servicesTitle: "Services for every part of your facility.",
  servicesLead:
    "From daily housekeeping to pest control and trained manpower, delivered by teams with a named supervisor.",
  industriesTitle: "Built for the way your site runs.",
  industriesLead:
    "Offices, factories and hospitals each need different standards, schedules and skills. We plan for yours.",
  whyTitle: "One partner. Clear accountability.",
  whyLead:
    "Your premises, your hygiene standards and your staff compliance, managed as one operation with a single point of contact.",
  videosTitle: "See our teams at work.",
  videosLead: "Real routines, real equipment. Tap any clip to watch it full screen.",
  processTitle: "From assessment to audit, in five steps.",
  trackRecordTitle: "Registered, compliant and accountable.",
  trackRecordLead:
    "The facts behind our service: how long we have operated, what we cover and the registrations you can check before you sign.",
  testimonialsTitle: "What our clients say.",
  testimonialsNote:
    "Five-star reviews from our Google Business Profile, lightly edited for spelling and grammar.",
};
export const guaranteeHours = 24;
export const guarantee = `Report a service issue within ${guaranteeHours} hours and we’ll re-service the area at no extra charge.`;
export const services = [
  {
    slug: "integrated-facility-management",
    name: "Integrated Facility Management",
    short: "Facility Management",
    icon: Layers3,
    category: "Integrated services",
    text: "One partner for cleaning, support services and manpower: one contact, one invoice, defined SLAs and monthly reporting.",
  },
  {
    slug: "housekeeping-services",
    name: "Housekeeping & Cleaning Services",
    short: "Housekeeping",
    icon: Sparkles,
    category: "Soft services",
    text: "Daily, mechanized and deep cleaning for offices, factories and homes.",
  },
  {
    slug: "commercial-cleaning",
    name: "Commercial & Office Cleaning",
    short: "Office Cleaning",
    icon: PanelsTopLeft,
    category: "Soft services",
    text: "Daily or periodic cleaning for offices, IT parks and showrooms, priced per sq ft or per deployment.",
  },
  {
    slug: "pest-control",
    name: "Integrated Pest Control",
    short: "Pest Control",
    icon: ShieldCheck,
    category: "Soft services",
    text: "Odourless, regulation-compliant pest and rodent control for offices, kitchens, hospitals and factories.",
  },
  {
    slug: "manpower-payroll",
    name: "Manpower & Payroll",
    short: "Manpower & Payroll",
    icon: UsersRound,
    category: "Workforce solutions",
    text: "Trained housekeeping and support staff with managed payroll, PF and ESIC filings.",
  },
  {
    slug: "labour-contractor-services",
    name: "Labour Contractor Services",
    short: "Labour Contracting",
    icon: HardHat,
    category: "Workforce solutions",
    text: "Semi-skilled and unskilled contract labour for factories, warehouses and sites, with wages, PF, ESIC and compliance handled by ECFS.",
  },
];
export const secondary = [
  {
    slug: "specialised-cleaning",
    name: "Specialised Cleaning",
    text: "Glass façade and high-rise cleaning, floor and marble polishing, and post-construction cleaning. Solar panel and water-tank cleaning on request.",
  },
  {
    slug: "pantry-office-support",
    name: "Pantry & Office Support",
    text: "Trained pantry staff, front-office support and administrative manpower.",
  },
  {
    slug: "gardening",
    name: "Gardening",
    text: "Scheduled upkeep of lawns, planters and outdoor areas, so entrances, courtyards and landscaped spaces stay neat and welcoming all year round.",
  },
  {
    slug: "event-housekeeping",
    name: "Event Housekeeping",
    text: "On-demand support for corporate events, conferences and exhibitions before, during and after.",
  },
];
export const industries = [
  {
    slug: "facility-management-for-offices",
    name: "Corporate & IT/ITES",
    icon: Building2,
    text: "Daily housekeeping, pantry, front-office support and pest control for offices and tech parks.",
  },
  {
    slug: "facility-management-for-factories",
    name: "Manufacturing & Industrial",
    icon: Factory,
    text: "Industrial deep cleaning, machine-area housekeeping and labour supply across GIDC estates.",
  },
  {
    slug: "facility-management-for-hospitals",
    name: "Healthcare & Hospitals",
    icon: HeartPulse,
    text: "Infection-aware housekeeping, shift-based manpower and waste-handling support from trained staff.",
  },
  {
    slug: "facility-management-for-education",
    name: "Education & Institutions",
    icon: GraduationCap,
    text: "Campus cleaning, hostel and classroom housekeeping, and event support.",
  },
  {
    slug: "facility-management-for-retail",
    name: "Commercial & Retail",
    icon: Store,
    text: "Showroom cleaning, façade and floor care, and footfall-ready hygiene scheduled around trading hours.",
  },
  {
    slug: "facility-management-for-societies",
    name: "Residential Societies",
    icon: House,
    text: "Common-area housekeeping, gardening, security support and pest control.",
  },
  {
    slug: "facility-management-for-pharma",
    name: "Pharmaceuticals",
    icon: FlaskConical,
    text: "Controlled-environment cleaning and compliance-aware housekeeping for pharmaceutical sites.",
  },
  {
    slug: "facility-management-for-malls",
    name: "Shopping Malls",
    icon: ShoppingBag,
    text: "Large-floor mechanized cleaning, restroom hygiene and event housekeeping.",
  },
];
export const areas = (
  [
    [
      "ahmedabad",
      "Ahmedabad",
      "Integrated facility management for offices, factories, institutions and residential complexes, coordinated from our Prahladnagar head office.",
    ],
    [
      "gandhinagar",
      "Gandhinagar",
      "Housekeeping, office support and pest control for institutions and commercial premises.",
    ],
    [
      "gift-city",
      "GIFT City",
      "Daily housekeeping, pantry support, front-office staff and pest control for corporate offices and financial institutions in GIFT City, Gandhinagar.",
    ],
    [
      "sg-highway",
      "SG Highway",
      "Office cleaning, floor care and glass cleaning for workplaces and showrooms along the SG Highway corridor.",
    ],
    [
      "prahladnagar",
      "Prahladnagar",
      "Our head office on Corporate Road coordinates cleaning, staffing and site assessments for local businesses.",
    ],
    [
      "sanand-gidc",
      "Sanand GIDC",
      "Industrial deep cleaning, machine-area housekeeping and trained workforce support for manufacturing sites.",
    ],
    [
      "vadodara",
      "Vadodara",
      "Scheduled cleaning, pest control and staffing scoped to commercial and industrial premises.",
    ],
    [
      "surat",
      "Surat",
      "Daily and periodic facility cleaning for offices, showrooms and retail spaces.",
    ],
    [
      "rajkot",
      "Rajkot",
      "Mechanized cleaning and housekeeping support for commercial and industrial facilities.",
    ],
    [
      "bhubaneswar",
      "Bhubaneswar",
      "Facility management in Odisha is coordinated from our regional office in Laxmi Sagar, Bhubaneswar.",
    ],
    [
      "rajasthan",
      "Rajasthan",
      "Multi-site housekeeping and facility support under one contract and consistent service standards.",
    ],
  ] as const
).map(([key, name, text]) => ({ slug: `facility-management-${key}`, name, text }));
export const trust = [
  { icon: Clock3, top: "Since 2018", low: "Operating since" },
  { icon: MapPinned, top: company.coverage.label, low: "Service coverage" },
  { icon: UsersRound, top: "Trained & verified", low: "Workforce" },
  { icon: ClipboardCheck, top: "100% compliance company", low: "PF · ESIC · GST" },
];
export const differentiators = [
  [
    Layers3,
    "One accountable partner",
    "Cleaning, support services and manpower under one contract.",
  ],
  [
    UsersRound,
    "Trained & verified staff",
    "Screened, background-checked and trained before deployment.",
  ],
  [ShieldCheck, "100% statutory compliance", "PF, ESIC and GST compliance on each deployment."],
  [Leaf, "Eco-friendly methods", "Responsible products and practices, matched to the site."],
  [Sparkles, "Satisfaction guarantee", guarantee],
  [
    ClipboardCheck,
    "Transparent reporting",
    "Monthly checklists, SLA reviews and a named point of contact.",
  ],
  [
    MapPinned,
    `${company.coverage.label} coverage`,
    `Facility management for single and multiple sites across ${company.coverage.country}.`,
  ],
] as const;
export const process = [
  ["Free site assessment", "We survey your premises and understand your requirements."],
  ["Custom proposal & SLA", "A scoped plan with staffing, schedule and transparent pricing."],
  ["Trained deployment", "Verified staff, uniforms, materials and a site supervisor."],
  ["Supervision & audits", "Daily checklists, quality audits and monthly reviews."],
  ["Continuous improvement", "We act on feedback and refine the programme over time."],
];
export const faqs = [
  [
    "What is integrated facility management?",
    `Integrated facility management (IFM) brings housekeeping, cleaning, pest control, support services and manpower together through one provider and one point of contact. ECFS provides IFM across ${company.coverage.country}.`,
  ],
  [
    "What services does ECFS provide?",
    "ECFS provides integrated facility management, housekeeping, commercial and deep cleaning, pest control, pantry and office support, gardening, event housekeeping, staffing, labour contracting and PF/ESIC-compliant payroll outsourcing.",
  ],
  [
    "Which cities and states does ECFS serve?",
    `ECFS offers ${company.coverage.label} service coverage, with a head office in Ahmedabad and a regional office in Bhubaneswar. Share your city and requirements for a site assessment.`,
  ],
  [
    "How much do housekeeping or cleaning services cost in Ahmedabad?",
    "Housekeeping and cleaning in Ahmedabad can be priced per square foot, per deployment or as a fixed monthly contract. Floor area, staffing, frequency and scope determine the cost. A free site assessment provides an exact, itemised quote.",
  ],
  [
    "Is ECFS staff PF and ESIC compliant?",
    "Yes. ECFS is registered for Provident Fund (PF) and ESIC and manages the statutory deductions and filings for its workforce.",
  ],
  [
    "Can I start with one service and add more later?",
    "Yes. Many sites start with housekeeping or office cleaning and later add pest control, gardening, pantry support or manpower. ECFS updates the scope and SLA as services are added, so everything stays under one contract and one point of contact.",
  ],
  ["Does ECFS offer a satisfaction guarantee?", `Yes. ${guarantee}`],
  [
    "How do I get a quote or start service?",
    `Call ${company.phone}, email ${company.email}, or use the contact form to request a callback. ECFS arranges a free site visit, then sends a scoped proposal with pricing and an SLA.`,
  ],
  [
    "Why choose ECFS over other facility management companies in Gujarat?",
    "ECFS combines trained and verified staff, statutory compliance, eco-friendly methods and one accountable contract for cleaning, support services and manpower.",
  ],
];
export const navigation = [
  ["Services", "services"],
  ["Industries", "industries"],
  ["Why ECFS", "why-ecfs"],
  ["Contact", "contact"],
] as const;
