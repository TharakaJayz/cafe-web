"use client";

import { useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconBrandWhatsapp, IconCalendarPlus, IconCheck } from "@tabler/icons-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { bookingIcs, bookingMessage, downloadFile } from "@/lib/booking";
import type { Booking, Restaurant } from "@/lib/data/types";
import { longDate } from "@/lib/dates";
import { whatsappLink } from "@/lib/format";
import { LAST_BOOKING_KEY } from "./book-form";

const read = () => {
  try {
    return sessionStorage.getItem(LAST_BOOKING_KEY);
  } catch {
    return null;
  }
};

/** G5. The booking comes from this tab's session, so it works in demo and Firebase mode. */
export function BookingSent({ restaurant: r, bookingRef: wantedRef }: { restaurant: Restaurant; bookingRef?: string }) {
  const t = useTranslations("bookSent");
  const locale = useLocale();
  const raw = useSyncExternalStore(
    () => () => {},
    read,
    () => null,
  );
  const parsed = raw ? (JSON.parse(raw) as Booking) : null;
  const b = parsed && (!wantedRef || parsed.ref === wantedRef) ? parsed : null;

  return (
    <div className="mx-auto max-w-[640px] px-4 pt-10 pb-28 text-center md:pt-16">
      <div className="mx-auto mb-6 grid size-24 animate-pop place-items-center rounded-full bg-tea-soft text-tea">
        <IconCheck size={52} aria-hidden />
      </div>
      <h1 className="mb-3 text-[40px] md:text-5xl">{b ? t("title") : t("missingTitle")}</h1>
      <p className="text-lg text-muted">{b ? t("text") : t("missingText")}</p>

      {b && (
        <dl className="my-7 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2.5 rounded-[20px] border border-line bg-card p-5 text-left md:p-6">
          <dt className="text-muted">{t("reference")}</dt>
          <dd className="font-bold">{b.ref}</dd>
          <dt className="text-muted">{t("name")}</dt>
          <dd className="font-semibold break-words">{b.name}</dd>
          <dt className="text-muted">{t("when")}</dt>
          <dd className="font-semibold">
            {longDate(b.date, locale)}, {b.time}
          </dd>
          <dt className="text-muted">{t("people")}</dt>
          <dd className="font-semibold">
            {b.guests}
            {b.sunset && ` · ${t("sunset")}`}
          </dd>
        </dl>
      )}

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
        {b ? (
          <Button onClick={() => downloadFile(`spice-rock-${b.ref}.ics`, bookingIcs(b, r), "text/calendar")}>
            <IconCalendarPlus size={20} aria-hidden />
            {t("calendar")}
          </Button>
        ) : null}
        {b && (
          <a
            href={whatsappLink(r.whatsapp, bookingMessage(b, r.name))}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold text-tea hover:bg-tea-soft"
          >
            <IconBrandWhatsapp size={20} aria-hidden />
            {t("openWhatsapp")}
          </a>
        )}
        <ButtonLink href="/menu" variant="outline">
          {t("menu")}
        </ButtonLink>
        <ButtonLink href="/" variant="ghost">
          {t("home")}
        </ButtonLink>
      </div>
    </div>
  );
}
