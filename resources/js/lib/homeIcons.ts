import {
  Factory, Car, HeartPulse, Building2, Cpu, ShieldCheck, Globe, Code, Cloud,
  Users, Briefcase, Truck, GraduationCap, ShoppingCart, Landmark, Zap,
  Database, Plane, Store, Wrench, Network, Sparkles,
} from "lucide-react";

/** Icons the admin can pick for the home page "Who we serve" cards. */
export const HOME_ICONS = {
  factory: Factory,
  car: Car,
  heart: HeartPulse,
  building: Building2,
  cpu: Cpu,
  shield: ShieldCheck,
  globe: Globe,
  code: Code,
  cloud: Cloud,
  users: Users,
  briefcase: Briefcase,
  truck: Truck,
  graduation: GraduationCap,
  cart: ShoppingCart,
  bank: Landmark,
  zap: Zap,
  database: Database,
  plane: Plane,
  store: Store,
  wrench: Wrench,
  network: Network,
  sparkles: Sparkles,
} as const;

export type HomeIconName = keyof typeof HOME_ICONS;
export const HOME_ICON_NAMES = Object.keys(HOME_ICONS) as HomeIconName[];
