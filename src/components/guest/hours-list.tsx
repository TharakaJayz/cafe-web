"use client";

import { useLocale, useTranslations } from "next-intl";
import { isClosedOn } from "@/lib/booking";
import type { Restaurant } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { addDays, formatDate, todayIso, weekdayIso } from "@/lib/dates";
import { openState, to12h } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Opening hours with today in bold; live so the owner's changes show straight away. */
export function HoursList({ restaurant }: { restaurant: Restaurant }) {
  const t = useTranslations("home");
  const locale = useLocale();
  const r = useDemoStore()?.restaurant ?? restaurant;
  const today = todayIso();
  const todayIndex = openState(r).today;
  // A Monday to label the weekdays in the visitor's language.
  const monday = addDays(today, -weekdayIso(today));
  return (
    <dl>
      {r.hours.map((h) => (
        <div
          key={h.day}
          className={cn(
            "flex justify-between gap-4 border-b border-dashed border-line py-2 text-[15px]",
            h.day === todayIndex && "font-bold text-tea",
          )}
        >
          <dt>{formatDate(addDays(monday, h.day), locale, { weekday: "long" })}</dt>
          <dd>
            {h.closed || (h.day === todayIndex && isClosedOn(r, today))
              ? t("closedDay")
              : `${to12h(h.opens)} – ${to12h(h.closes)}`}
          </dd>
        </div>
      ))}
    </dl>
  );
}
