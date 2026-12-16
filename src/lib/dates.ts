// Dates are stored as "yyyy-mm-dd" in Sri Lanka time and times as "HH:mm".
// Day maths is done in UTC on the ISO string so the device's time zone never shifts a day.

export const timeZone = "Asia/Colombo";

/** Today's date in Sri Lanka time as yyyy-mm-dd. */
export function todayIso(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
}

/** Current time in Sri Lanka as "HH:mm". */
export function nowHhmm(now = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
}

function utc(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

export function addDays(iso: string, days: number): string {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000);
}

/** 0 = Monday … 6 = Sunday, matching OpeningHours.day. */
export function weekdayIndex(iso: string): number {
  return (utc(iso).getUTCDay() + 6) % 7;
}

export function formatDate(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  return utc(iso).toLocaleDateString(locale === "en" ? "en-GB" : locale, { timeZone: "UTC", ...options });
}

/** "Thursday 18 December" */
export function longDate(iso: string, locale = "en"): string {
  return formatDate(iso, locale, { weekday: "long", day: "numeric", month: "long" });
}

/** "Thu 18" */
export function shortDay(iso: string, locale = "en"): string {
  return formatDate(iso, locale, { weekday: "short", day: "numeric" });
}

/** Minutes since midnight for "HH:mm". */
export function minutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** Friendly "how long ago" for owner lists: Just now · 25 min ago · Today, 9:12 am · Yesterday, 9:12 pm · 3 days ago · Last week. */
export function timeAgo(ms: number, now = Date.now()): { key: string; values?: Record<string, string | number> } {
  const diff = Math.max(0, now - ms);
  const mins = Math.round(diff / 60_000);
  if (mins < 2) return { key: "justNow" };
  if (mins < 60) return { key: "minutesAgo", values: { count: mins } };
  const today = todayIso(new Date(now));
  const day = todayIso(new Date(ms));
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" })
    .format(new Date(ms))
    .toLowerCase()
    .replace(/\s/g, " ");
  const days = daysBetween(day, today);
  if (days === 0) return { key: "todayAt", values: { time } };
  if (days === 1) return { key: "yesterdayAt", values: { time } };
  if (days < 7) return { key: "daysAgo", values: { count: days } };
  return { key: "lastWeek" };
}
