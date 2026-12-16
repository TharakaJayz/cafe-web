import type { Locale } from "@/i18n/locales";

/** Text the owner writes once in English; translations are added at setup. */
export type Localized = { en: string } & Partial<Record<Locale, string>>;

export const categoryIds = ["breakfast", "rice", "kottu", "seafood", "drinks", "desserts"] as const;
export type CategoryId = (typeof categoryIds)[number];

export type DietTag = "veg" | "vegan";
export type Spice = 0 | 1 | 2 | 3;

export interface Dish {
  id: string;
  category: CategoryId;
  name: Localized;
  description: Localized;
  priceLkr: number;
  tags: DietTag[];
  spice: Spice;
  allergens: string[];
  soldOut: boolean;
  signature?: boolean;
  order: number;
  /** Real photo once uploaded; until then a drawn placeholder uses `palette`. */
  photoUrl?: string;
  palette: [string, string, string];
  kind?: "plate" | "cup";
}

/** Packed boxes on the pre-order page. */
export interface Pack {
  id: string;
  name: Localized;
  description: Localized;
  priceLkr: number;
  palette: [string, string, string];
}

export interface Special {
  title: Localized;
  note: Localized;
  priceLkr: number;
  /** ISO date (yyyy-mm-dd) after which the special stops showing. */
  showUntil: string;
}

export interface EventItem {
  id: string;
  date: string; // yyyy-mm-dd
  title: Localized;
  text: Localized;
}

export interface OpeningHours {
  /** 0 = Monday … 6 = Sunday */
  day: number;
  opens: string; // "07:00"
  closes: string; // "22:00"
  /** Closed all day (weekly day off). */
  closed?: boolean;
}

/** Holiday closure: the website shows "Closed today" on these days and booking is off. */
export interface Closure {
  id: string;
  from: string; // yyyy-mm-dd
  to: string; // yyyy-mm-dd, inclusive
  note?: string;
}

export const slotGroups = ["lunch", "sunset", "dinner"] as const;
export type SlotGroup = (typeof slotGroups)[number];
export type BookingSlots = Record<SlotGroup, string[]>;

export interface RestaurantStatus {
  open: boolean;
  fullyBookedTonight: boolean;
  preordersOn: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  address: string;
  whatsapp: string;
  instagram?: string;
  googleReviewUrl: string;
  mapsUrl: string;
  rating: { value: number; count: number };
  hours: OpeningHours[];
  closures: Closure[];
  /** Times guests can pick on the booking page. */
  slots: BookingSlots;
  maxGuestsPerSlot: number;
  /** Manual switches the owner flips on the Today screen. */
  status: RestaurantStatus;
  /** LKR per 1 unit of currency, set by the owner. */
  rates: { USD: number; EUR: number };
}

/** The parts of Restaurant the owner edits on the Settings screen. */
export type Settings = Pick<
  Restaurant,
  "name" | "address" | "whatsapp" | "instagram" | "hours" | "closures" | "slots" | "maxGuestsPerSlot" | "rates"
>;

export type Currency = "LKR" | "USD" | "EUR";

export type BookingStatus = "new" | "confirmed" | "declined";

export interface Booking {
  id: string;
  /** Short reference shown to the guest and staff, e.g. B-110. */
  ref: string;
  name: string;
  phone: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
  guests: number;
  sunset: boolean;
  note: string;
  status: BookingStatus;
  createdAt: number;
}

export const preOrderSteps = ["new", "preparing", "ready", "collected"] as const;
export type PreOrderStatus = (typeof preOrderSteps)[number];

export interface OrderItem {
  id: string;
  name: string;
  qty: number;
  priceLkr: number;
}

export interface PreOrder {
  id: string;
  /** Short order number, e.g. P-232. */
  ref: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  how: "pickup" | "deliver";
  guesthouse: string;
  items: OrderItem[];
  totalLkr: number;
  note: string;
  status: PreOrderStatus;
  createdAt: number;
}

export interface Feedback {
  id: string;
  stars: number;
  text: string;
  phone: string;
  createdAt: number;
  handled: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  phone: string;
  job: string;
}

export type Role = "owner" | "staff";

/** Everything the guest site and dashboard read, in one snapshot. */
export interface StoreState {
  restaurant: Restaurant;
  dishes: Dish[];
  packs: Pack[];
  special: Special | null;
  events: EventItem[];
  bookings: Booking[];
  preorders: PreOrder[];
  feedback: Feedback[];
  staff: StaffMember[];
}

export type NewBooking = Omit<Booking, "id" | "ref" | "status" | "createdAt">;
export type NewPreOrder = Omit<PreOrder, "id" | "ref" | "status" | "createdAt">;
export type NewFeedback = Omit<Feedback, "id" | "createdAt" | "handled">;
