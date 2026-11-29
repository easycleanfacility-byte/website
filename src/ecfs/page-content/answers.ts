// "Quick answer" boxes for service pages: one question a buyer actually asks,
// answered in 40–60 words at the top of the page. Search answer boxes, voice
// assistants and AI tools quote short, self-contained answers like these, so
// each one restates only facts already on its page. The same pair is added to
// the page's FAQPage structured data.

export type QuickAnswer = { question: string; answer: string };

export const quickAnswers: Record<string, QuickAnswer> = {
  "integrated-facility-management": {
    question: "What is integrated facility management?",
    answer:
      "Integrated facility management (IFM) brings housekeeping, cleaning, pest control, support services and manpower under one contract. With ECFS you get a single point of contact, a written SLA, one consolidated invoice and monthly performance reviews, instead of coordinating separate vendors for cleaning, maintenance and staffing.",
  },
  "housekeeping-services": {
    question: "What do housekeeping services include?",
    answer:
      "Housekeeping services cover the daily work that keeps a building clean and hygienic: sweeping and mopping, washroom sanitation, dusting, waste collection and restocking consumables. ECFS adds mechanized cleaning for large floor areas and periodic deep cleaning, delivered by trained staff under a named site supervisor.",
  },
  "commercial-cleaning": {
    question: "What does commercial office cleaning cover?",
    answer:
      "Commercial office cleaning covers workstations, meeting rooms, reception areas, pantries and washrooms. ECFS schedules it before opening, quietly during business hours or after the last shift, and prices it per square foot or per deployment, so offices, IT parks and showrooms stay ready for staff and visitors.",
  },
  "pest-control": {
    question: "What is integrated pest control?",
    answer:
      "Integrated pest control is an ongoing programme, not a one-off spray. It combines inspection, targeted treatment, monitoring and prevention to keep cockroaches, ants, termites, flies, mosquitoes and rodents under control, and looks at why pests are getting in. ECFS uses odourless, regulation-compliant treatments.",
  },
  "manpower-payroll": {
    question: "What is manpower and payroll outsourcing?",
    answer:
      "Manpower and payroll outsourcing means ECFS supplies the staff your site needs, such as housekeepers, pantry and front-office staff, and keeps them on its own payroll. ECFS manages salaries, PF and ESIC contributions and the related filings, so your HR team does not have to.",
  },
  "labour-contractor-services": {
    question: "What are labour contractor services?",
    answer:
      "Labour contractor services mean ECFS supplies semi-skilled and unskilled workers, such as loading crews, packers and production helpers, to your site and employs them itself. ECFS pays their wages, manages PF and ESIC, keeps attendance and statutory records, and supervises the workers, so you get the labour without the paperwork.",
  },
  "specialised-cleaning": {
    question: "What is specialised cleaning?",
    answer:
      "Specialised cleaning handles jobs routine housekeeping cannot do safely: glass façade and high-rise exterior cleaning, marble and granite floor polishing, and post-construction clean-up. ECFS also cleans solar panels and water storage tanks on request, using trained crews and the right equipment for each job.",
  },
  "pantry-office-support": {
    question: "What does pantry and office support include?",
    answer:
      "Pantry and office support provides the staff who keep a workplace running: pantry staff who serve refreshments and manage stock, front-office staff who welcome visitors and handle calls, and administrative assistants for filing, couriers and meeting-room preparation. ECFS trains, supervises and keeps them on its payroll.",
  },
  "event-housekeeping": {
    question: "What is event housekeeping?",
    answer:
      "Event housekeeping is cleaning and hygiene support before, during and after an event. ECFS prepares halls, stages, washrooms and dining areas before guests arrive, keeps them clean and clears waste during the event, then handles the clean-up so the venue can be returned on time.",
  },
};
