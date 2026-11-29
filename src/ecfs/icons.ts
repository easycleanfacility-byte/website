import {
  Award,
  BadgeCheck,
  Briefcase,
  Bug,
  Building2,
  ClipboardCheck,
  Clock3,
  Droplets,
  Factory,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  Hotel,
  House,
  Layers3,
  Leaf,
  MapPinned,
  PanelsTopLeft,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trees,
  Truck,
  UsersRound,
  Warehouse,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

/**
 * Icons an admin can choose for service, industry and "why ECFS" cards. Content documents
 * store the name (e.g. "Sparkles"); the site maps it back to the component.
 */
export const iconMap = {
  Award,
  BadgeCheck,
  Briefcase,
  Bug,
  Building2,
  ClipboardCheck,
  Clock3,
  Droplets,
  Factory,
  FlaskConical,
  GraduationCap,
  HardHat,
  HeartPulse,
  Hotel,
  House,
  Layers3,
  Leaf,
  MapPinned,
  PanelsTopLeft,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trees,
  Truck,
  UsersRound,
  Warehouse,
  Wrench,
  Zap,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconMap;
export const iconNames = Object.keys(iconMap).sort() as IconName[];

export function isIconName(value: unknown): value is IconName {
  return typeof value === "string" && Object.hasOwn(iconMap, value);
}

export function iconNameOf(icon: unknown): IconName {
  const entry = Object.entries(iconMap).find(([, component]) => component === icon);
  if (!entry) throw new Error("Icon is not in iconMap (src/ecfs/icons.ts)");
  return entry[0] as IconName;
}

export function iconFromName(name: unknown): LucideIcon {
  return isIconName(name) ? iconMap[name] : Sparkles;
}
