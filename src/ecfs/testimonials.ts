// Five-star reviews from the ECFS Google Business Profile (each rating checked on Google).
// Quotes keep each reviewer's own sentences; only spelling, grammar and punctuation are
// fixed, as the section's note says. Never rephrase, add words the reviewer did not write
// (such as the tags they ticked) or present invented reviews as real. Reviewers are
// credited by first name and last initial.
export type Testimonial = {
  quote: string;
  /** Reviewer as shown on the site: first name and last initial. */
  name: string;
  /** What the job was, in our words, so the quote has context. */
  context: string;
  /** Star rating the reviewer gave on Google. Only 5-star reviews are shown. */
  rating: 5;
};

/**
 * Google rating summary, copied from the profile by hand. Refresh rating, count and both
 * dates together; a test fails once `checkedOn` is more than six months old.
 */
export const googleRating = {
  rating: 4.8,
  count: 222,
  asOf: "November 2026",
  checkedOn: "2026-11-26",
  url: "https://maps.google.com/?cid=3395533370727613864",
} as const;

export type ClientLogo = {
  name: string;
  /** Absolute URL or /public path to the logo image. Omit for a text badge. */
  image?: string;
  alt?: string;
  /** Logo artwork is white (made for dark headers); render it as a dark silhouette. */
  mono?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Extremely happy with the service. Our office is in Shivalik Shilp at Iscon Cross Road, and these guys just made it brand new. Initially it looked like four hours of work to them, but it took a whole day (yes, we made it that dirty 😅). At the end of the day, they made it shine like new.",
    name: "Siddharth P.",
    context: "Office deep cleaning, Ahmedabad",
    rating: 5,
  },
  {
    quote:
      "We got deep cleaning of the whole house done by them. Mr Praful and his team are extremely professional. They finished the entire deep cleaning of my bungalow in one day and left my home sparkling clean. I highly, highly recommend them.",
    name: "Priyansha V.",
    context: "Bungalow deep cleaning",
    rating: 5,
  },
  {
    quote:
      "Great service! They were very professional and came exactly on time, as they had said. The staff were super polite. Would definitely be a recurring customer!",
    name: "Rishwa S.",
    context: "Home deep cleaning",
    rating: 5,
  },
  {
    quote:
      "Superb service by Prafulbhai and team. Totally satisfied, and I will highly recommend them for deep cleaning services. They removed all the stains, glue and dust from all corners of my home after our interior work was completed.",
    name: "Sneha K.",
    context: "Post-interior deep cleaning",
    rating: 5,
  },
  {
    quote:
      "I had tried a few cleaning services before, but Easy Clean Facility Services truly stands out. They transformed my messy house into a neat and fresh living space. I will definitely recommend them to my friends and family.",
    name: "Jai V.",
    context: "Home cleaning",
    rating: 5,
  },
  {
    quote:
      "It was a good experience with the services offered by the team. They did the deep cleaning very properly. Happy with their service.",
    name: "Vijitha N.",
    context: "Deep cleaning",
    rating: 5,
  },
];

// Real ECFS client list supplied by the owner. Logos were taken from each company's
// official website (or its parent group's brand where the Indian entity has none);
// clients without a confirmed official logo render as a text badge.
const L = (file: string) => `/client-logos/${file}`;

export const clientLogos: ClientLogo[] = [
  { name: "Capetown Village Resort" },
  { name: "De Soto Technologies" },
  { name: "Ecosmob Technologies", image: L("ecosmob.webp"), mono: true },
  { name: "Mifamed Medical", image: L("mifamed.jpg") },
  { name: "Villy View Club & Resort" },
  { name: "Sunkkalp Pharmachem" },
  { name: "Biotech Vision Care", image: L("biotech-vision-care.png") },
  { name: "StayiNow Hospitality" },
  { name: "Suvjay Industries", image: L("suvjay-industries.svg") },
  { name: "Pressure Jet Systems", image: L("pressurejet.png") },
  { name: "Macleods Pharmaceuticals", image: L("macleods-pharmaceuticals.svg") },
  { name: "Rich Valley Dryfruit" },
  { name: "GK Silver" },
  { name: "Wonderbotz India", image: L("wonderbotz.svg") },
  { name: "Nedspice Dehydration India", image: L("nedspice.svg") },
  { name: "Kitten Enterprises", image: L("kitten-enterprises.png") },
  { name: "Axio Biosolutions", image: L("axio-biosolutions.svg") },
  { name: "Instantly Yours" },
  { name: "Growme Envious Digital Solutions" },
  { name: "The Zury Resort And Hotel" },
  { name: "Entigrity" },
  { name: "Juniper Hotels", image: L("juniper-hotels.png"), mono: true },
  { name: "Kamal Milk Foods" },
  { name: "Partap Spintex" },
  { name: "Indafco Ventures" },
  { name: "Nectar Human Resource Services" },
  { name: "Patria Hospitalities" },
  { name: "Translink Infrastructure Consultants", image: L("translink-infra.svg") },
  { name: "Sark EPC Projects" },
  { name: "Autocomp Corporation Panse" },
  { name: "Autoline Industries", image: L("autoline-industries.jpg") },
  { name: "Stitched Textiles" },
  { name: "Oppermann Webbing India", image: L("oppermann.svg") },
  { name: "AL Mahmood Charitable Trust" },
  { name: "JRS Pharma & Gujarat Microwax", image: L("jrs-pharma.png") },
  { name: "Eris Therapeutics", image: L("eris-therapeutics.svg") },
  { name: "Patidar Exports", image: L("patidar-exports.png") },
  { name: "Stelmec", image: L("stelmec.svg") },
  { name: "Elevation Tax And Accounting" },
  { name: "Edkem Pharmaceuticals", image: L("edkem-pharma.png") },
  { name: "Kamla Amrut Pharmaceutical" },
  { name: "Marelli Motherson Automotive Lighting", image: L("marelli.jpg") },
  { name: "K.I.Z Foods", image: L("kiz-foods.png") },
  { name: "Radiant Innovative Manufacturing" },
  { name: "DAV International School", image: L("dav-international-school.png") },
  { name: "Sacmi Engineering India", image: L("sacmi.svg") },
  { name: "Kuoe Keystone Education", image: L("keystone-universe.svg"), mono: true },
  { name: "SA Seasonings & Condiments" },
  { name: "Veeglow Industries" },
  { name: "Suspa Pneumatics India", image: L("suspa.png") },
  { name: "Pharmalab India", image: L("pharmalab.png") },
  { name: "Aan Lifescience" },
  { name: "Aan Pharma" },
  { name: "Hi-Lex India", image: L("hi-lex.svg") },
  { name: "Oerlikon Balzers Coating India", image: L("oerlikon-balzers.svg") },
  { name: "IDEX India", image: L("idex.svg"), mono: true },
  { name: "Takemoto Yohki India", image: L("takemoto.svg") },
  { name: "Geelong Healthcare Manufacturing" },
  { name: "Care Essentials International", image: L("care-essentials.png") },
  { name: "Chemco Moulding Solutions", image: L("chemco.svg") },
  { name: "Kostwein India", image: L("kostwein.png") },
  { name: "HCP Wellness", image: L("hcp-wellness.svg") },
  { name: "Karamtara Engineering", image: L("karamtara.png") },
  { name: "KEI Industries", image: L("kei-industries.png") },
  { name: "Filter Concept", image: L("filter-concept.png") },
];
