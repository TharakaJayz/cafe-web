"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { dayLabel } from "@/components/book/day-label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { advancePreOrder, setPreOrderStatus } from "@/lib/data/repository";
import { preOrderSteps, type PreOrder, type PreOrderStatus } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { formatLkr, whatsappLink } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageHeader, Pill } from "./ui";

const nextLabel = { new: "start", preparing: "markReady", ready: "markCollected" } as const;

export function OrdersView() {
  const t = useTranslations("orders");
  const td = useTranslations("dates");
  const locale = useLocale();
  const toast = useToast();
  const s = useDemoStore();
  const [tab, setTab] = useState<PreOrderStatus>("new");

  if (!s) return <div aria-busy className="h-[60dvh]" />;

  const byStatus = (st: PreOrderStatus) =>
    s.preorders
      .filter((o) => o.status === st)
      .sort((a, b) => (st === "collected" ? b.createdAt - a.createdAt : a.date.localeCompare(b.date) || a.time.localeCompare(b.time)));

  const advance = async (o: PreOrder) => {
    const before = await advancePreOrder(o);
    const to = preOrderSteps[preOrderSteps.indexOf(before) + 1];
    const key = to === "preparing" ? "toastPreparing" : to === "ready" ? "toastReady" : "toastCollected";
    toast(t(key, { ref: o.ref, name: o.name }), { undo: () => setPreOrderStatus(o.id, before) });
  };

  const message = (o: PreOrder) =>
    t(`msg${o.status[0].toUpperCase()}${o.status.slice(1)}` as "msgNew", {
      name: o.name,
      ref: o.ref,
      restaurant: s.restaurant.name,
      how: o.how === "pickup" ? t("howPickup") : t("howDeliver", { place: o.guesthouse }),
    });

  return (
    <>
      <PageHeader title={t("title")} text={t("text")} />

      {/* Phones and tablets: one step at a time. Desktop (lg): all four columns. */}
      <div role="tablist" aria-label={t("tabs")} className="no-scrollbar -mx-4 mb-4 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0 lg:hidden">
        {preOrderSteps.map((k) => (
          <button
            key={k}
            role="tab"
            id={`order-tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`order-col-${k}`}
            onClick={() => setTab(k)}
            className={cn(
              "-mb-px min-h-12 shrink-0 border-b-[3px] px-3.5 font-semibold",
              tab === k ? "border-tea text-tea" : "border-transparent text-muted",
            )}
          >
            {t(k)} ({byStatus(k).length})
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-4">
        {preOrderSteps.map((k) => {
          const orders = byStatus(k);
          return (
            <section
              key={k}
              id={`order-col-${k}`}
              aria-label={t(k)}
              className={cn("rounded-[18px] lg:bg-sand/60 lg:p-3", tab === k ? "block" : "hidden lg:block")}
            >
              <h2 className="mb-3 hidden items-center justify-between font-sans text-base font-bold lg:flex">
                {t(k)}
                <Pill tone={k === "new" && orders.length ? "new" : "grey"}>{orders.length}</Pill>
              </h2>
              {orders.length === 0 && <p className="p-2 text-muted">{t("nothing")}</p>}
              <ul className="grid gap-3">
                {orders.map((o) => (
                  <li key={o.id} className="rounded-2xl border border-line bg-white p-4">
                    <p className="flex justify-between gap-2 font-bold">
                      <span>{o.ref}</span>
                      <span className="text-right">
                        {dayLabel(o.date, td, locale)} {o.time}
                      </span>
                    </p>
                    <p className="mt-1 font-semibold break-words">{o.name}</p>
                    <ul className="my-2 list-disc pl-5 text-[15px] text-muted">
                      {o.items.map((i) => (
                        <li key={i.id}>
                          {i.qty} × {i.name}
                        </li>
                      ))}
                    </ul>
                    {o.note && <p className="mb-2 text-sm break-words text-muted">{t("note")}: {o.note}</p>}
                    <p className="text-sm text-muted">
                      {o.how === "pickup" ? t("pickup") : t("deliver", { place: o.guesthouse })} · {formatLkr(o.totalLkr)}
                    </p>
                    <div className="mt-3 grid gap-2">
                      {o.status !== "collected" && (
                        <Button
                          variant={o.status === "ready" ? "dark" : "main"}
                          className="min-h-12 w-full"
                          onClick={() => advance(o)}
                          aria-label={`${t(nextLabel[o.status])} ${o.ref}`}
                        >
                          {t(nextLabel[o.status])}
                        </Button>
                      )}
                      <a
                        href={whatsappLink(o.phone, message(o))}
                        target="_blank"
                        rel="noopener"
                        aria-label={t("whatsapp", { name: o.name })}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-line font-semibold text-tea hover:bg-tea-soft"
                      >
                        <IconBrandWhatsapp size={20} aria-hidden />
                        {t("whatsappShort")}
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
