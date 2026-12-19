"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { IconCalendarEvent, IconChalkboard, IconCircleOff, IconEye, IconShoppingBag } from "@tabler/icons-react";
import { Switch } from "@/components/ui/form";
import { ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { setStatus } from "@/lib/data/repository";
import type { RestaurantStatus } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { longDate, nowHhmm, todayIso } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Card, PageHeader, Pill, statusTone } from "./ui";
import { useRole } from "./role-provider";

type SwitchKey = keyof RestaurantStatus;

export function TodayView() {
  const t = useTranslations("today");
  const ts = useTranslations("status");
  const locale = useLocale();
  const toast = useToast();
  const { name } = useRole();
  const s = useDemoStore();

  // Server render and hydration have no data yet; the page fills in straight after.
  if (!s) return <div aria-busy className="h-[60dvh]" />;

  const today = todayIso();
  const status = s.restaurant.status;
  const hour = Number(nowHhmm().slice(0, 2));
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

  const flip = (key: SwitchKey, on: boolean) => {
    const was = status[key];
    void setStatus({ [key]: on });
    const message = t(`toast${key === "open" ? "Open" : key === "fullyBookedTonight" ? "Full" : "Pre"}${on ? "On" : "Off"}` as "toastOpenOn");
    toast(message, { undo: () => setStatus({ [key]: was }) });
  };

  const switches: { key: SwitchKey; title: string; text: string }[] = [
    { key: "open", title: t("openTitle"), text: status.open ? t("openOn") : t("openOff") },
    {
      key: "fullyBookedTonight",
      title: t("fullTitle"),
      text: status.fullyBookedTonight ? t("fullOn") : t("fullOff"),
    },
    { key: "preordersOn", title: t("preTitle"), text: status.preordersOn ? t("preOn") : t("preOff") },
  ];

  const newBookings = s.bookings.filter((b) => b.status === "new" && b.date >= today).length;
  const newOrders = s.preorders.filter((o) => o.status === "new").length;
  const unread = s.feedback.filter((f) => !f.handled).length;
  const counters = [
    { href: "/owner/bookings", n: newBookings, label: t("newBookings") },
    { href: "/owner/orders", n: newOrders, label: t("newOrders") },
    { href: "/owner/feedback", n: unread, label: t("feedbackToRead") },
  ];

  const timeline = [
    ...s.bookings
      .filter((b) => b.date === today)
      .map((b) => ({
        key: b.id,
        time: b.time,
        icon: IconCalendarEvent,
        text: `${b.name} · ${t("people", { count: b.guests })}${b.sunset ? ` · ${t("sunset")}` : ""}`,
        status: b.status,
        label: b.status === "new" ? ts("bookingNew") : ts(b.status),
        href: "/owner/bookings",
      })),
    ...s.preorders
      .filter((o) => o.date === today && o.status !== "collected")
      .map((o) => ({
        key: o.id,
        time: o.time,
        icon: IconShoppingBag,
        text: `${o.ref} · ${o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}`,
        status: o.status,
        label: ts(o.status),
        href: "/owner/orders",
      })),
  ].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <PageHeader
        title={t(greeting, { name })}
        text={t("subtitle", { date: longDate(today, locale) })}
        action={
          <ButtonLink href="/" variant="outline" size="sm">
            <IconEye size={18} aria-hidden />
            {t("seeWebsite")}
          </ButtonLink>
        }
      />

      <div className="grid gap-3 md:grid-cols-3 md:gap-4">
        {switches.map(({ key, title, text }) => (
          <Card key={key} className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-sans text-lg font-bold">{title}</h2>
              <p className="text-sm text-muted">{text}</p>
            </div>
            <Switch size="lg" checked={status[key]} onChange={(on) => flip(key, on)} label={title} />
          </Card>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3 md:mt-4 md:gap-4">
        {counters.map(({ href, n, label }) => (
          <Link
            key={href}
            href={href}
            className="block rounded-[20px] border border-line bg-white p-4 transition-transform hover:-translate-y-0.5 md:p-[22px]"
          >
            <b className={cn("block font-display text-4xl leading-[1.1] font-medium md:text-5xl", n > 0 && "text-clay")}>{n}</b>
            <span className="text-sm font-semibold text-muted md:text-base">{label}</span>
          </Link>
        ))}
      </div>

      <div className="my-6 flex flex-col gap-3 sm:flex-row md:my-8">
        <ButtonLink href="/owner/specials">
          <IconChalkboard size={20} aria-hidden />
          {t("postSpecial")}
        </ButtonLink>
        <ButtonLink href="/owner/menu" variant="outline">
          <IconCircleOff size={20} aria-hidden />
          {t("markSoldOut")}
        </ButtonLink>
      </div>

      <h2 className="mb-3.5 text-[26px] md:text-[28px]">{t("timeline")}</h2>
      {timeline.length === 0 ? (
        <p className="text-muted">{t("empty")}</p>
      ) : (
        <ul className="grid gap-2.5">
          {timeline.map(({ key, time, icon: Icon, text, status: st, label, href }) => (
            <li key={key}>
              <Link
                href={href}
                className="grid min-h-14 grid-cols-[52px_40px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-[14px] border border-line bg-white px-3.5 py-3 sm:grid-cols-[64px_40px_minmax(0,1fr)_auto]"
              >
                <span className="font-bold">{time}</span>
                <span className="grid size-10 place-items-center rounded-[10px] bg-tea-soft text-tea">
                  <Icon size={20} aria-hidden />
                </span>
                <span className="min-w-0 break-words">{text}</span>
                <Pill tone={statusTone[st]} className="col-start-3 justify-self-start sm:col-start-4">
                  {label}
                </Pill>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

