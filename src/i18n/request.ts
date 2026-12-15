import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale } from "./locales";
import en from "../../messages/en.json";

type Messages = typeof en;

/** Deep-merge so any key missing in a translation falls back to English. */
function withFallback(base: Messages, overrides: Partial<Messages>): Messages {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    const baseValue = (base as Record<string, unknown>)[key];
    out[key] =
      value && typeof value === "object" && baseValue && typeof baseValue === "object"
        ? withFallback(baseValue as Messages, value as Partial<Messages>)
        : value;
  }
  return out as Messages;
}

// Locale comes from a cookie (no /en/ prefixes in URLs), so a table QR code
// always points at the same /menu address whatever language the guest picks.
export default getRequestConfig(async () => {
  const store = await cookies();
  const cookieLocale = store.get("NEXT_LOCALE")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : defaultLocale;
  const messages = locale === "en" ? en : withFallback(en, (await import(`../../messages/${locale}.json`)).default);
  return { locale, messages };
});
