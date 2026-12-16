/** Languages guests can pick on the website. */
export const guestLocales = ["en", "ru", "de", "fr", "zh"] as const;
/** Languages the owner and staff can pick in the dashboard. */
export const ownerLocales = ["en", "si", "ta"] as const;

export const allLocales = ["en", "ru", "de", "fr", "zh", "si", "ta"] as const;
export type Locale = (typeof allLocales)[number];
export type GuestLocale = (typeof guestLocales)[number];

export const defaultLocale: Locale = "en";
export const localeCookie = "NEXT_LOCALE";

export const localeNames: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
  de: "Deutsch",
  fr: "Français",
  zh: "中文",
  si: "සිංහල",
  ta: "தமிழ்",
};

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (allLocales as readonly string[]).includes(value);
}
