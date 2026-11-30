/**
 * Site footage. Files live in /public/videos (see its README). All clips are original
 * AI-generated footage (Higgsfield, Nov 2026). Admins can swap any clip in the admin panel
 * (Images & videos); the keys below are what those edits are stored against, so keep them.
 */
export type Clip = { src: string; title: string; label: string; text: string };
export const clips = {
  /** Home hero background and the showcase's large card. */
  ambient: {
    src: "/videos/hero-atrium.mp4",
    title: "Atrium scrubbing",
    label: "Housekeeping",
    text: "Walk-behind scrubbers clean and dry high-traffic atriums in a single pass.",
  },
  floor: {
    src: "/videos/floor-care.mp4",
    title: "Stone floor polishing",
    label: "Deep cleaning",
    text: "Marble and granite restored with the right pads, chemicals and technique.",
  },
  team: {
    src: "/videos/team-at-work.mp4",
    title: "Daily housekeeping teams",
    label: "Commercial",
    text: "Trained, uniformed crews with safety signage and supervised checklists.",
  },
  office: {
    src: "/videos/office-cleaning.mp4",
    title: "Office & pantry care",
    label: "Workplaces",
    text: "Hygienic pantries, breakout areas and workstations, every shift.",
  },
  facade: {
    src: "/videos/facade-cleaning.mp4",
    title: "High-rise façade cleaning",
    label: "Specialised",
    text: "Gondola-based glass cleaning by harnessed, safety-trained technicians.",
  },
  industrial: {
    src: "/videos/industrial-floor-care.mp4",
    title: "Industrial floor care",
    label: "Industrial",
    text: "Ride-on scrubbers cover large plant and warehouse floors quickly and safely.",
  },
  atrium: {
    src: "/videos/facility-ambient.mp4",
    title: "Mechanized floor care",
    label: "Housekeeping",
    text: "Scrubber-driers keep large lobbies and atriums spotless without disrupting the day.",
  },
  lobby: {
    src: "/videos/lobby-scrubbing.mp4",
    title: "Lobby floor care",
    label: "Commercial",
    text: "Glass-walled lobbies kept polished from opening to close.",
  },
  scrubber: {
    src: "/videos/scrubber-closeup.mp4",
    title: "Scrub, rinse, dry",
    label: "Equipment",
    text: "Professional machines lift dirt and leave floors dry and safe to walk on.",
  },
} satisfies Record<string, Clip>;
export const showreel: Clip[] = [
  clips.ambient,
  clips.facade,
  clips.team,
  clips.office,
  clips.industrial,
  clips.floor,
  clips.atrium,
  clips.lobby,
  clips.scrubber,
];
