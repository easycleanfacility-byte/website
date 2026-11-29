// Current job openings shown on the Careers page.
//
// DRAFT – NEEDS HR REVIEW. These postings are live, but their details were
// drafted, not supplied by ECFS HR. For each role, HR should confirm:
//   [ ] the role is actually open
//   [ ] `location` – the cities or sites it is based at
//   [ ] `experience` – the minimum experience required
//   [ ] `responsibilities` and `requirements` – match the real job
//   [ ] `type` – full-time or shift work
// Remove a role as soon as it is filled, so the page never lists stale jobs.
// To add one, copy an entry and give it a unique `slug`.

export type JobDepartment = "Management" | "Corporate" | "Site operations";

export type JobOpening = {
  slug: string;
  title: string;
  department: JobDepartment;
  location: string;
  type: "Full-time" | "Full-time · Shifts";
  experience: string;
  summary: string;
  responsibilities: readonly string[];
  requirements: readonly string[];
};

export const jobDepartments: readonly JobDepartment[] = [
  "Management",
  "Corporate",
  "Site operations",
];

export const jobOpenings: readonly JobOpening[] = [
  {
    slug: "operations-manager",
    title: "Operations Manager",
    department: "Management",
    location: "Ahmedabad",
    type: "Full-time",
    experience: "5+ years in facility management",
    summary:
      "Run day-to-day operations across client sites, so every contract meets its SLA on staffing, quality and compliance.",
    responsibilities: [
      "Oversee site supervisors and staffing across multiple client sites",
      "Track SLAs, daily checklists and quality audits, and act on gaps",
      "Plan manpower, shifts, equipment and consumables",
      "Lead monthly service reviews with clients",
    ],
    requirements: [
      "Experience managing multi-site housekeeping or facility operations",
      "Working knowledge of PF, ESIC and labour compliance",
      "Strong team leadership and reporting skills",
      "Willingness to travel between sites",
    ],
  },
  {
    slug: "client-relationship-manager",
    title: "Client Relationship Manager",
    department: "Management",
    location: "Ahmedabad",
    type: "Full-time",
    experience: "3+ years in client servicing",
    summary:
      "Be the single point of contact for our clients, and keep every account satisfied, informed and growing.",
    responsibilities: [
      "Manage a portfolio of corporate, industrial and healthcare clients",
      "Run monthly reviews and share service reports",
      "Resolve service issues quickly with the operations team",
      "Identify renewals and additional service needs",
    ],
    requirements: [
      "Experience in account management, ideally in facility services",
      "Clear communication in English, Hindi and Gujarati",
      "Organised, responsive and comfortable with client escalations",
    ],
  },
  {
    slug: "business-development-executive",
    title: "Sales / Business Development Executive",
    department: "Corporate",
    location: "Ahmedabad",
    type: "Full-time",
    experience: "1–4 years in B2B sales",
    summary:
      "Win new facility management contracts with offices, factories, hospitals and institutions.",
    responsibilities: [
      "Generate leads and meet decision-makers at prospective sites",
      "Arrange free site assessments with the operations team",
      "Prepare proposals and follow up to closure",
      "Maintain a clear sales pipeline and report weekly",
    ],
    requirements: [
      "Experience in B2B or service sales; facility services is a plus",
      "Good presentation and negotiation skills",
      "Own two-wheeler and willingness to travel locally",
    ],
  },
  {
    slug: "hr-executive",
    title: "HR Executive",
    department: "Corporate",
    location: "Ahmedabad",
    type: "Full-time",
    experience: "2+ years in HR and recruitment",
    summary:
      "Hire, onboard and support our site workforce, and keep every employee record and statutory filing in order.",
    responsibilities: [
      "Source and screen candidates for site and office roles",
      "Manage onboarding, background verification and training schedules",
      "Maintain attendance and employee records",
      "Coordinate PF, ESIC and payroll inputs with accounts",
    ],
    requirements: [
      "Experience in high-volume recruitment, ideally blue-collar hiring",
      "Working knowledge of PF, ESIC and labour law",
      "Good command of MS Excel",
    ],
  },
  {
    slug: "payroll-accounts-executive",
    title: "Payroll & Accounts Executive",
    department: "Corporate",
    location: "Ahmedabad",
    type: "Full-time",
    experience: "2+ years in payroll or accounts",
    summary:
      "Process payroll for our site workforce and keep statutory payments and client billing accurate.",
    responsibilities: [
      "Process monthly payroll from attendance records",
      "File PF, ESIC and other statutory returns on time",
      "Prepare client invoices and reconcile payments",
    ],
    requirements: [
      "B.Com or equivalent",
      "Experience with payroll and statutory compliance",
      "Familiarity with Tally and MS Excel",
    ],
  },
  {
    slug: "site-supervisor",
    title: "Site Supervisor",
    department: "Site operations",
    location: "Ahmedabad · Sanand · Bhubaneswar",
    type: "Full-time · Shifts",
    experience: "2+ years supervising housekeeping teams",
    summary:
      "Lead the team at a client site, and make sure checklists, attendance and quality standards are met every shift.",
    responsibilities: [
      "Allocate duties and manage shift attendance",
      "Run daily checklists and quality audits",
      "Train new staff on site methods and safety",
      "Report issues and requirements to the operations manager",
    ],
    requirements: [
      "Experience supervising housekeeping or facility staff",
      "Basic reporting skills and a smartphone",
      "Reliable, punctual and calm under pressure",
    ],
  },
  {
    slug: "housekeeping-staff",
    title: "Housekeeping Staff",
    department: "Site operations",
    location: "Multiple sites in Gujarat and Odisha",
    type: "Full-time · Shifts",
    experience: "Freshers welcome",
    summary:
      "Keep offices, factories, hospitals and societies clean and hygienic, working with a trained team and a site supervisor.",
    responsibilities: [
      "Daily cleaning of floors, washrooms, cabins and common areas",
      "Follow site checklists and hygiene standards",
      "Handle cleaning materials and equipment safely",
    ],
    requirements: [
      "Willingness to learn; training is provided",
      "Punctual and disciplined",
      "Prior housekeeping experience is a plus",
    ],
  },
  {
    slug: "mechanized-cleaning-operator",
    title: "Mechanized Cleaning Operator",
    department: "Site operations",
    location: "Ahmedabad · Sanand",
    type: "Full-time · Shifts",
    experience: "1+ year operating floor machines",
    summary:
      "Operate scrubber-driers, single-disc machines and vacuum equipment for large floors and deep cleaning.",
    responsibilities: [
      "Run and maintain floor cleaning machines",
      "Carry out scheduled deep cleaning and floor care",
      "Report machine faults and consumable needs",
    ],
    requirements: [
      "Experience with scrubber-driers or similar machines",
      "Physically fit and safety-conscious",
    ],
  },
  {
    slug: "pantry-front-office-assistant",
    title: "Pantry & Front-Office Assistant",
    department: "Site operations",
    location: "Ahmedabad",
    type: "Full-time",
    experience: "Freshers welcome",
    summary:
      "Support client workplaces with pantry service, reception and day-to-day office assistance.",
    responsibilities: [
      "Serve tea, coffee and refreshments and keep the pantry clean",
      "Greet visitors and manage the front desk",
      "Assist with basic office errands",
    ],
    requirements: ["Well-groomed and courteous", "Basic English is a plus for front-office roles"],
  },
];
