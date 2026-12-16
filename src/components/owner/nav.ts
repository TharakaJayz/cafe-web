import {
  IconCalendarEvent,
  IconConfetti,
  IconMessageCircle,
  IconSettings,
  IconShoppingBag,
  IconSun,
  IconToolsKitchen2,
} from "@tabler/icons-react";

export type { Role } from "@/lib/data/types";

export const ownerNav = [
  { href: "/owner", key: "today", icon: IconSun, ownerOnly: false, mobile: true },
  { href: "/owner/bookings", key: "bookings", icon: IconCalendarEvent, ownerOnly: false, mobile: true },
  { href: "/owner/orders", key: "orders", icon: IconShoppingBag, ownerOnly: false, mobile: true },
  { href: "/owner/menu", key: "menu", icon: IconToolsKitchen2, ownerOnly: false, mobile: true },
  { href: "/owner/specials", key: "specials", icon: IconConfetti, ownerOnly: false, mobile: false },
  { href: "/owner/feedback", key: "feedback", icon: IconMessageCircle, ownerOnly: false, mobile: false },
  { href: "/owner/settings", key: "settings", icon: IconSettings, ownerOnly: true, mobile: false },
] as const;
