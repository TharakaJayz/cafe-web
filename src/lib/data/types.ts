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
  /** Manual switches the owner flips on the Today screen. */
  status: { open: boolean; fullyBookedTonight: boolean; preordersOn: boolean };
  /** LKR per 1 unit of currency, set by the owner. */
  rates: { USD: number; EUR: number };
}

export type Currency = "LKR" | "USD" | "EUR";
