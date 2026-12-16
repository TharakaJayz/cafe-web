import type { Locale } from "@/i18n/locales";
import type { Currency, Localized, Restaurant } from "./data/types";
import { isClosedOn } from "./booking";
import { todayIso } from "./dates";

export function localized(text: Localized, locale: Locale): string {
  return text[locale] ?? text.en;
}

export function formatLkr(amount: number): string {
  return `LKR ${Math.round(amount).toLocaleString("en-US")}`;
}

/** Main price in the guest's currency; LKR is always shown alongside. */
export function formatPrice(lkr: number, currency: Currency, rates: Restaurant["rates"]) {
  if (currency === "LKR") return { main: formatLkr(lkr), sub: null };
  const value = lkr / rates[currency];
  const symbol = currency === "USD" ? "$" : "€";
  return { main: `${symbol}${value < 10 ? value.toFixed(1) : Math.round(value)}`, sub: formatLkr(lkr) };
}

/** "Open now" is the owner's manual switch combined with today's hours. */
export function openState(r: Restaurant, now = new Date()) {
  const local = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
  const day = (local.getDay() + 6) % 7;
  const hours = r.hours.find((h) => h.day === day);
  const hhmm = `${String(local.getHours()).padStart(2, "0")}:${String(local.getMinutes()).padStart(2, "0")}`;
  const withinHours = !!hours && !hours.closed && hhmm >= hours.opens && hhmm < hours.closes;
  // Holiday closures and weekly days off close the whole day.
  const closedToday = isClosedOn(r, todayIso(now));
  const open = r.status.open && withinHours && !closedToday;
  return { open, closedToday, closes: hours?.closes ?? "", opens: hours?.opens ?? "", today: day };
}

export function to12h(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 || 12;
  return m ? `${hour}:${String(m).padStart(2, "0")} ${suffix}` : `${hour} ${suffix}`;
}

export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
