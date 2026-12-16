import { addDays, shortDay, todayIso } from "@/lib/dates";

/** "Today", "Tomorrow", then "Thu 18". */
export function dayLabel(iso: string, t: (key: "today" | "tomorrow") => string, locale: string, now = new Date()) {
  const today = todayIso(now);
  if (iso === today) return t("today");
  if (iso === addDays(today, 1)) return t("tomorrow");
  return shortDay(iso, locale);
}
