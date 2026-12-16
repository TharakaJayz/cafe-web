import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { MenuView } from "@/components/menu/menu-view";
import { getDishes, getRestaurant, getSpecial } from "@/lib/data/repository";
import type { Locale } from "@/i18n/locales";

export const metadata: Metadata = { title: "Menu" };

// Table QR codes point here. Language lives in a cookie, so the URL never changes.
export default async function MenuPage() {
  const [r, dishes, special, locale] = await Promise.all([getRestaurant(), getDishes(), getSpecial(), getLocale()]);
  return <MenuView dishes={dishes} special={special} rates={r.rates} locale={locale as Locale} />;
}
