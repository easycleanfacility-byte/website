import atrium from "@/assets/ecfs-blue-atrium.webp";
import cleaning from "@/assets/ecfs-blue-cleaning.webp";
import exterior from "@/assets/ecfs-blue-exterior.webp";
import facility from "@/assets/ecfs-blue-facility.webp";
import healthcare from "@/assets/ecfs-blue-healthcare.webp";
import industrial from "@/assets/ecfs-blue-industrial.webp";
import office from "@/assets/ecfs-blue-office.webp";
import retail from "@/assets/ecfs-blue-retail.webp";
import supervision from "@/assets/ecfs-blue-supervision.webp";
import managingDirector from "@/assets/ecfs-md-prafulla-behera.webp";
import parallaxBuilding from "@/assets/ecfs-parallax-building.webp";
import parallaxSky from "@/assets/ecfs-parallax-sky.webp";

export type FacilityImage = { url: string; alt: string };
export const photos = {
  atrium: {
    url: atrium,
    alt: "Illustrative scene of mechanized floor cleaning in a modern commercial atrium",
  },
  cleaning: {
    url: cleaning,
    alt: "Illustrative scene of a cleaner using a walk-behind floor scrubber",
  },
  exterior: {
    url: exterior,
    alt: "Illustrative exterior of a contemporary commercial building",
  },
  facility: {
    url: facility,
    alt: "Illustrative architectural model of office, industrial and healthcare facilities",
  },
  healthcare: {
    url: healthcare,
    alt: "Illustrative scene of a daylight-filled hospital corridor",
  },
  industrial: { url: industrial, alt: "Illustrative interior of a logistics facility" },
  office: { url: office, alt: "Illustrative interior of a contemporary workplace" },
  retail: { url: retail, alt: "Illustrative interior of a multi-level shopping centre" },
  supervision: {
    url: supervision,
    alt: "Illustrative scene of two site supervisors reviewing a checklist",
  },
} satisfies Record<string, FacilityImage>;

/**
 * Layers cut from the `exterior` photo for the home page parallax band: the sky alone
 * (decorative) and the building with its trees on a transparent background.
 */
export const parallaxLayers = {
  sky: parallaxSky,
  building: {
    url: parallaxBuilding,
    alt: "Illustrative exterior of a contemporary commercial building among trees",
  },
};

export const portraits = {
  managingDirector: {
    url: managingDirector,
    alt: "Portrait of Mr. Prafulla Behera, Managing Director of ECFS, in a dark suit at the ECFS office",
  },
} satisfies Record<string, FacilityImage>;

const featurePhotos: Record<string, FacilityImage> = {
  "integrated-facility-management": photos.office,
  "housekeeping-services": photos.cleaning,
  "commercial-cleaning": photos.atrium,
  "manpower-payroll": photos.supervision,
  "labour-contractor-services": photos.industrial,
  "specialised-cleaning": photos.cleaning,
  "pantry-office-support": photos.office,
  gardening: photos.exterior,
  "facility-management-for-offices": photos.office,
  "facility-management-for-factories": photos.industrial,
  "facility-management-for-hospitals": photos.healthcare,
  "facility-management-for-retail": photos.retail,
  "facility-management-for-malls": photos.retail,
  "facility-management-for-education": photos.exterior,
  "facility-management-for-societies": photos.exterior,
  about: photos.supervision,
  careers: photos.supervision,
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
