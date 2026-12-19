"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { IconBrandWhatsapp, IconLink, IconSunset2 } from "@tabler/icons-react";
import { dayLabel } from "@/components/book/day-label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { updateBookingStatus } from "@/lib/data/repository";
import type { Booking, BookingStatus } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { copyText } from "@/lib/copy";
import { longDate, todayIso } from "@/lib/dates";
import { whatsappLink } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Card, EmptyState, PageHeader, Pill, statusTone } from "./ui";

type Tab = "today" | "upcoming" | "past";
const tabs: Tab[] = ["today", "upcoming", "past"];

export function BookingsView() {
  const t = useTranslations("bookings");
  const ts = useTranslations("status");
  const td = useTranslations("dates");
  const locale = useLocale();
  const toast = useToast();
  const s = useDemoStore();
  const [tab, setTab] = useState<Tab>("today");

  if (!s) return <div aria-busy className="h-[60dvh]" />;

  const today = todayIso();
  const inTab = (b: Booking, k: Tab) => (k === "today" ? b.date === today : k === "upcoming" ? b.date > today : b.date < today);
  const sort = (a: Booking, b: Booking) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
  const counts = Object.fromEntries(tabs.map((k) => [k, s.bookings.filter((b) => inTab(b, k)).length])) as Record<Tab, number>;
  const list = s.bookings.filter((b) => inTab(b, tab)).sort(tab === "past" ? (a, b) => sort(b, a) : sort);

  const copyLink = async () => {
    const url = `${window.location.origin}/book`;
    toast((await copyText(url)) ? t("linkCopied") : t("linkFallback", { url }));
  };

  const setStatus = (b: Booking, status: Exclude<BookingStatus, "new">) => {
    const before = b.status;
    void updateBookingStatus(b.id, status);
    toast(t(status === "confirmed" ? "toastConfirmed" : "toastDeclined", { name: b.name }), {
      undo: () => updateBookingStatus(b.id, before),
    });
  };

  const message = (b: Booking) =>
    t(b.status === "confirmed" ? "msgConfirmed" : b.status === "declined" ? "msgDeclined" : "msgNew", {
      name: b.name,
      restaurant: s.restaurant.name,
      ref: b.ref,
      when: `${longDate(b.date)}, ${b.time}`,
      count: b.guests,
    });

  return (
    <>
      <PageHeader
        title={t("title")}
        text={t("text")}
        action={
          <Button variant="outline" size="sm" onClick={copyLink}>
            <IconLink size={18} aria-hidden />
            {t("copyLink")}
          </Button>
        }
      />

      <div role="tablist" aria-label={t("tabs")} className="no-scrollbar mb-5 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((k) => (
          <button
            key={k}
            role="tab"
            id={`tab-${k}`}
            aria-selected={tab === k}
            aria-controls="bookings-panel"
            onClick={() => setTab(k)}
            className={cn(
              "-mb-px min-h-12 shrink-0 border-b-[3px] px-4 font-semibold",
              tab === k ? "border-tea text-tea" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {t(k)} ({counts[k]})
          </button>
        ))}
      </div>

      <div role="tabpanel" id="bookings-panel" aria-labelledby={`tab-${tab}`}>
        {list.length === 0 ? (
          <EmptyState
            title={t("emptyTitle")}
            text={t("emptyText")}
            action={
              <Button variant="outline" size="sm" onClick={copyLink}>
                {t("copyLink")}
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-3">
            {list.map((b) => (
              <li key={b.id}>
                <Card
                  className={cn(
                    "grid gap-x-5 gap-y-3 md:grid-cols-[90px_minmax(0,1.4fr)_minmax(0,1fr)_210px] md:items-center",
                    b.status === "declined" && "opacity-70",
                  )}
                >
                  <div className="flex items-baseline gap-3 md:block">
                    <p className="font-display text-[30px] leading-none md:text-[26px]">{b.time}</p>
                    <p className="text-sm text-muted">{dayLabel(b.date, td, locale)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <b className="text-lg break-words">{b.name}</b>
                      <Pill tone={statusTone[b.status]}>{b.status === "new" ? ts("bookingNew") : ts(b.status)}</Pill>
                    </p>
                    <p className="text-sm break-words text-muted">
                      {b.ref}
                      {b.note && ` · "${b.note}"`}
                    </p>
                  </div>
                  <div>
                    <b>{t("people", { count: b.guests })}</b>
                    {b.sunset && (
                      <p className="flex items-center gap-1 text-sm text-muted">
                        <IconSunset2 size={16} aria-hidden /> {t("sunset")}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 md:flex-nowrap md:justify-end">
                    <a
                      href={whatsappLink(b.phone, message(b))}
                      target="_blank"
                      rel="noopener"
                      aria-label={t("whatsapp", { name: b.name })}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-line px-4 font-semibold text-tea hover:bg-tea-soft max-md:flex-1 md:size-11 md:px-0"
                    >
                      <IconBrandWhatsapp size={20} aria-hidden />
                      <span className="md:sr-only">{t("whatsappShort")}</span>
                    </a>
                    {b.status === "new" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="min-h-11 border-clay text-clay hover:bg-clay-soft max-md:flex-1"
                          onClick={() => setStatus(b, "declined")}
                          aria-label={`${t("decline")} ${b.name}`}
                        >
                          {t("decline")}
                        </Button>
                        <Button
                          variant="dark"
                          size="sm"
                          className="min-h-11 max-md:flex-1"
                          onClick={() => setStatus(b, "confirmed")}
                          aria-label={`${t("confirm")} ${b.name}`}
                        >
                          {t("confirm")}
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
