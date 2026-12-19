"use client";

import { useLocale, useTranslations } from "next-intl";
import { IconSunset2 } from "@tabler/icons-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import type { EventItem, Special } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { formatDate, todayIso } from "@/lib/dates";
import { formatLkr, localized } from "@/lib/format";
import type { Locale } from "@/i18n/locales";

/** Today's special board and upcoming events, live from the owner's dashboard. */
export function TodaySection({ special: serverSpecial, events: serverEvents }: { special: Special | null; events: EventItem[] }) {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const live = useDemoStore();
  const today = todayIso();
  const special = live ? (live.special && live.special.showUntil >= today ? live.special : null) : serverSpecial;
  const events = live ? live.events.filter((e) => e.date >= today) : serverEvents;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      {special ? (
        <Reveal className="rounded-t-[200px] rounded-b-[20px] border-2 border-night-line bg-night-deep px-6 pt-16 pb-10 text-center md:px-11 md:pt-18">
          <p className="font-hand text-4xl leading-none text-turmeric-2">{t("todaysSpecial")}</p>
          <h3 className="mt-3 mb-2 text-3xl text-cream">{localized(special.title, locale)}</h3>
          <p className="text-night-muted">{localized(special.note, locale)}</p>
          <p className="mt-3 font-hand text-3xl text-turmeric-2">{formatLkr(special.priceLkr)}</p>
        </Reveal>
      ) : (
        <Reveal className="grid place-items-center rounded-t-[200px] rounded-b-[20px] border-2 border-dashed border-night-line px-6 pt-16 pb-10 text-center text-night-muted">
          <p className="font-hand text-3xl text-turmeric-2">{t("todaysSpecial")}</p>
          <p>{t("noSpecial")}</p>
        </Reveal>
      )}
      <div className="grid content-start gap-4">
        {events.map((e, i) => (
          <Reveal
            key={e.id}
            delay={i * 80}
            className="grid grid-cols-[72px_1fr] items-center gap-4 rounded-[18px] bg-night-2 p-4 sm:grid-cols-[96px_1fr_auto] sm:gap-5 sm:p-5"
          >
            <div className="rounded-xl bg-turmeric py-2 text-center leading-tight font-bold text-ink">
              {formatDate(e.date, locale, { month: "short" })}
              <span className="block font-display text-3xl font-medium">{Number(e.date.slice(8))}</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-xl break-words text-cream md:text-[22px]">{localized(e.title, locale)}</h3>
              <p className="text-[15px] text-night-muted">{localized(e.text, locale)}</p>
            </div>
            <ButtonLink href="/book" size="sm" className="col-span-2 sm:col-span-1">
              {tc("book")}
            </ButtonLink>
          </Reveal>
        ))}
        <Reveal className="grid grid-cols-[72px_1fr] items-center gap-4 rounded-[18px] bg-night-2 p-4 sm:grid-cols-[96px_1fr] sm:gap-5 sm:p-5">
          <div className="grid h-full place-items-center rounded-xl bg-tea-2 py-3 text-white">
            <IconSunset2 size={34} aria-hidden />
          </div>
          <div>
            <h3 className="text-xl text-cream md:text-[22px]">{t("sunsetTitle")}</h3>
            <p className="text-[15px] text-night-muted">{t("sunsetText")}</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
