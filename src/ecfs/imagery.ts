import atrium from "@/assets/ecfs-photo-atrium.webp";
import cleaning from "@/assets/ecfs-photo-cleaning.webp";
import crew from "@/assets/ecfs-photo-crew.webp";
import exterior from "@/assets/ecfs-photo-exterior.webp";
import facade from "@/assets/ecfs-photo-facade.webp";
import hero from "@/assets/ecfs-hero-atrium.webp";
import hero768 from "@/assets/ecfs-hero-atrium-768.webp";
import hero1280 from "@/assets/ecfs-hero-atrium-1280.webp";
import healthcare from "@/assets/ecfs-photo-healthcare.webp";
import industrial from "@/assets/ecfs-photo-industrial.webp";
import office from "@/assets/ecfs-photo-office.webp";
import retail from "@/assets/ecfs-photo-retail.webp";
import supervision from "@/assets/ecfs-photo-supervision.webp";
import team from "@/assets/ecfs-photo-team.webp";
import training from "@/assets/ecfs-photo-training.webp";
import managingDirector from "@/assets/ecfs-md-prafulla-behera.webp";
import parallaxBuilding from "@/assets/ecfs-parallax-building.webp";
import parallaxSky from "@/assets/ecfs-parallax-sky.webp";

export type FacilityImage = { url: string; alt: string };

/**
 * Responsive sources for the home hero's built-in image (the LCP element). Used only while
 * the hero is still this default: an admin-uploaded replacement is a single file served as-is,
 * so the hero falls back to a plain `src` then (see Hero.tsx). A phone fetches the 768-wide
 * variant (~48 KB) instead of the full 1920-wide file (~165 KB).
 */
export const heroDefault = {
  url: hero,
  srcSet: `${hero768} 768w, ${hero1280} 1280w, ${hero} 1920w`,
  sizes: "100vw",
};
export const photos = {
  atrium: {
    url: atrium,
    alt: "Illustrative scene of an ECFS cleaner using a walk-behind scrubber in a glass-walled atrium",
  },
  cleaning: {
    url: cleaning,
    alt: "Illustrative scene of an ECFS technician polishing a marble lobby floor with a single-disc machine",
  },
  crew: {
    url: crew,
    alt: "Illustrative scene of an ECFS housekeeping crew with a floor scrubber and cleaning trolley in a lobby",
  },
  exterior: {
    url: exterior,
    alt: "Illustrative scene of ECFS staff trimming hedges, spraying, cleaning glass doors and supervising outside an office building",
  },
  facade: {
    url: facade,
    alt: "Illustrative scene of harnessed technicians cleaning a glass tower from a gondola",
  },
  healthcare: {
    url: healthcare,
    alt: "Illustrative scene of an ECFS staff member checking a washroom vanity against a tablet checklist",
  },
  hero: {
    url: hero,
    alt: "Illustrative scene of an ECFS cleaner scrubbing the marble floor of a sunlit atrium",
  },
  industrial: {
    url: industrial,
    alt: "Illustrative scene of an ECFS operator driving a ride-on scrubber across a factory floor",
  },
  office: {
    url: office,
    alt: "Illustrative scene of an ECFS attendant wiping down an office pantry counter",
  },
  retail: {
    url: retail,
    alt: "Illustrative scene of an ECFS cleaner scrubbing the floor of a large glass atrium",
  },
  supervision: {
    url: supervision,
    alt: "Illustrative scene of an ECFS supervisor with a tablet checking a housekeeping team at work",
  },
  team: {
    url: team,
    alt: "Illustrative group photo of uniformed ECFS staff in an office lobby",
  },
  training: {
    url: training,
    alt: "Illustrative scene of ECFS trainees taking notes as a trainer demonstrates a floor scrubber",
  },
} satisfies Record<string, FacilityImage>;

/**
 * Home page parallax band: a sky over the city (decorative) behind the `exterior` photo
 * with its sky cut away, so the tagline slides between them.
 */
export const parallaxLayers = {
  sky: parallaxSky,
  building: {
    url: parallaxBuilding,
    alt: "Illustrative scene of ECFS staff tending the grounds and glass entrance of an office building",
  },
};

/** Site logo in the header. Editable in the admin panel (Images & videos). */
export const brand = {
  logo: { url: "/ecfs-logo.webp", alt: "ECFS – Easy Clean Facility Services" },
} satisfies Record<string, FacilityImage>;

export const portraits = {
  managingDirector: {
    url: managingDirector,
    alt: "Portrait of Mr. Prafulla Behera, Managing Director of ECFS, in a dark suit at the ECFS office",
  },
} satisfies Record<string, FacilityImage>;

const featurePhotos: Record<string, FacilityImage> = {
  "integrated-facility-management": photos.office,
  "housekeeping-services": photos.crew,
  "commercial-cleaning": photos.atrium,
  "manpower-payroll": photos.team,
  "labour-contractor-services": photos.industrial,
  "specialised-cleaning": photos.facade,
  "pantry-office-support": photos.office,
  gardening: photos.exterior,
  "facility-management-for-offices": photos.office,
  "facility-management-for-factories": photos.industrial,
  "facility-management-for-hospitals": photos.healthcare,
  "facility-management-for-retail": photos.retail,
  "facility-management-for-malls": photos.retail,
  "facility-management-for-education": photos.exterior,
  "facility-management-for-societies": photos.exterior,
  about: photos.team,
  careers: photos.training,
};
const defaultFeaturePhotos = { ...featurePhotos };
/** Admin override of a detail page's photo; `undefined` restores the default. */
export function setFeaturePhoto(slug: string, image: FacilityImage | undefined) {
  const fallback = defaultFeaturePhotos[slug];
  if (image) featurePhotos[slug] = image;
  else if (fallback) featurePhotos[slug] = fallback;
  else delete featurePhotos[slug];
}
export function imageFor(slug: string, kind?: string) {
  return featurePhotos[slug] ?? (kind === "Service Areas" ? photos.exterior : undefined);
}
