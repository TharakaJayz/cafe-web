"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconBrandWhatsapp, IconBuildingStore, IconCash, IconClockPause, IconMoped } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { DishArt } from "@/components/ui/illustrations";
import { DishPhoto } from "@/components/guest/dish-card";
import { Banner, ChipRow, ErrorText, Field, StepCard, Stepper, TextArea, TextInput, focusFirstError } from "@/components/ui/form";
import { SummaryLine, SummaryPanel } from "@/components/ui/summary-panel";
import { dayLabel } from "@/components/book/day-label";
import { PhoneField } from "@/components/book/phone-field";
import { joinPhone, nextDays, openPendingTab } from "@/lib/booking";
import { createPreOrder } from "@/lib/data/repository";
import { preorderExtras } from "@/lib/data/sample";
import type { Dish, OrderItem, Pack, PreOrder, Restaurant } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { minutes, nowHhmm, todayIso } from "@/lib/dates";
import { formatPrice, localized, whatsappLink } from "@/lib/format";
import { PICKUP_TIMES, PREORDER_DAYS, preOrderMessage, validatePreOrder, type PreOrderErrors } from "@/lib/preorder";
import { useCurrency } from "@/lib/use-currency";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/locales";

export const LAST_ORDER_KEY = "spice-rock-last-order";

type Line = { id: string; name: string; label: string; priceLkr: number };

export function PreorderForm({
  restaurant: serverRestaurant,
  dishes: serverDishes,
  packs: serverPacks,
}: {
  restaurant: Restaurant;
  dishes: Dish[];
  packs: Pack[];
}) {
  const t = useTranslations("preorder");
  const td = useTranslations("dates");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const live = useDemoStore();
  const r = live?.restaurant ?? serverRestaurant;
  const dishes = live?.dishes ?? serverDishes;
  const packs = live?.packs ?? serverPacks;
  const [currency] = useCurrency();
  const formRef = useRef<HTMLFormElement>(null);
  const paused = !r.status.preordersOn;

  const days = nextDays(PREORDER_DAYS);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [date, setDate] = useState(days[1]);
  const [time, setTime] = useState("06:00");
  const [how, setHow] = useState<PreOrder["how"]>("pickup");
  const [guesthouse, setGuesthouse] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("+94");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<PreOrderErrors>({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const extras = preorderExtras.map((id) => dishes.find((d) => d.id === id)).filter((d): d is Dish => !!d);
  const lines: Line[] = [
    ...packs.map((p) => ({ id: p.id, name: p.name.en, label: localized(p.name, locale), priceLkr: p.priceLkr })),
    ...extras.map((d) => ({ id: d.id, name: d.name.en, label: localized(d.name, locale), priceLkr: d.priceLkr })),
  ];
  const items = lines.filter((l) => (cart[l.id] ?? 0) > 0);
  const totalLkr = items.reduce((sum, l) => sum + l.priceLkr * cart[l.id], 0);
  const count = items.reduce((sum, l) => sum + cart[l.id], 0);
  const price = (lkr: number) => formatPrice(lkr, currency, r.rates);
  const totalText = (() => {
    const p = price(totalLkr);
    return p.sub ? `${p.main} · ${p.sub}` : p.main;
  })();

  const isPast = (x: string) => date === todayIso() && minutes(x) <= minutes(nowHhmm()) + 30;
  const clearError = (key: keyof PreOrderErrors) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  const setQty = (id: string, qty: number) => {
    setCart((c) => ({ ...c, [id]: Math.max(0, qty) }));
    clearError("items");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paused) return;
    setSaveError("");
    const errs = validatePreOrder(
      { itemCount: count, how, guesthouse, name, phone },
      { items: t("errItems"), guesthouse: t("errGuesthouse"), name: t("errName"), phone: t("errPhone") },
    );
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return focusFirstError(formRef.current);
    if (isPast(time)) return setSaveError(t("errTime"));

    setSaving(true);
    const tab = openPendingTab();
    try {
      const orderItems: OrderItem[] = items.map((l) => ({ id: l.id, name: l.name, qty: cart[l.id], priceLkr: l.priceLkr }));
      const order = await createPreOrder({
        name: name.trim(),
        phone: joinPhone(code, phone),
        date,
        time,
        how,
        guesthouse: how === "deliver" ? guesthouse.trim() : "",
        items: orderItems,
        totalLkr,
        note: note.trim(),
      });
      try {
        sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
      } catch {}
      tab.go(whatsappLink(r.whatsapp, preOrderMessage(order, r.name)));
      router.push(`/preorder/sent?ref=${encodeURIComponent(order.ref)}`);
    } catch {
      tab.cancel();
      setSaving(false);
      setSaveError(t("errSave"));
    }
  };

  const qty = (id: string, label: string, disabled = false) => (
    <Stepper
      size="sm"
      label={t("quantity", { name: label })}
      value={cart[id] ?? 0}
      min={0}
      max={disabled ? 0 : 20}
      onChange={(n) => setQty(id, n)}
      decreaseLabel={t("removeOne", { name: label })}
      increaseLabel={t("addOne", { name: label })}
    />
  );

  const details = (
    <div>
      {items.length ? (
        items.map((l) => (
          <SummaryLine key={l.id} label={`${cart[l.id]} × ${l.label}`}>
            {price(l.priceLkr * cart[l.id]).main}
          </SummaryLine>
        ))
      ) : (
        <p className="py-2.5 text-sm text-muted">
          <span className="lg:hidden">{t("empty")}</span>
          <span className="hidden lg:inline">{t("emptyDesktop")}</span>
        </p>
      )}
      <SummaryLine label={t("total")} strong>
        <span className="text-clay">{price(totalLkr).main}</span>
        {price(totalLkr).sub && <span className="block text-sm font-medium text-muted">{price(totalLkr).sub}</span>}
      </SummaryLine>
      <SummaryLine label={t("when")}>
        {dayLabel(date, td, locale)}, {time}
      </SummaryLine>
      <SummaryLine label={t("how")}>{how === "pickup" ? t("pickupAtCafe") : t("deliveryShort")}</SummaryLine>
      <Banner tone="ok" icon={<IconCash size={20} aria-hidden />} className="mt-4 mb-0">
        {t("payNote")}
      </Banner>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-56 md:px-8 md:pt-8 lg:pb-24">
      <h1 className="text-[40px] md:text-[56px]">{t("title")}</h1>
      <p className="mt-2 mb-6 text-muted">{t("intro")}</p>

      {paused && (
        <Banner icon={<IconClockPause size={20} aria-hidden />}>
          <b>{t("paused")}</b> {t("pausedText")}{" "}
          <a
            href={whatsappLink(r.whatsapp)}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline"
          >
            <IconBrandWhatsapp size={18} aria-hidden />
            {t("pausedButton")}
          </a>
        </Banner>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        <form id="preorder-form" ref={formRef} noValidate onSubmit={submit}>
          <fieldset disabled={paused} className={cn("min-w-0", paused && "opacity-55")}>
            <StepCard n={1} title={t("step1")}>
              <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
                {packs.map((p) => {
                  const label = localized(p.name, locale);
                  const pr = price(p.priceLkr);
                  return (
                    <li
                      key={p.id}
                      className={cn(
                        "grid grid-cols-[96px_minmax(0,1fr)] overflow-hidden rounded-[18px] border-[1.5px] bg-white md:grid-cols-1",
                        cart[p.id] ? "border-tea" : "border-line",
                      )}
                    >
                      <div className="aspect-square bg-tea-soft md:aspect-[4/3]">
                        <DishArt palette={p.palette} />
                      </div>
                      <div className="flex flex-col p-3 md:p-4">
                        <h3 className="text-lg leading-tight md:text-[19px]">{label}</h3>
                        <p className="mt-1 mb-2.5 text-sm text-muted">{localized(p.description, locale)}</p>
                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-clay">
                            {pr.main}
                            {pr.sub && <span className="block text-xs font-medium text-muted">{pr.sub}</span>}
                          </span>
                          {qty(p.id, label)}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <h3 className="mt-6 mb-2 font-sans text-[15px] font-semibold">{t("fromMenu")}</h3>
              <ul className="grid gap-2.5">
                {extras.map((d) => {
                  const label = localized(d.name, locale);
                  const pr = price(d.priceLkr);
                  return (
                    <li
                      key={d.id}
                      className={cn(
                        "grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 rounded-[16px] border border-line bg-white p-2.5 sm:grid-cols-[72px_minmax(0,1fr)_auto_auto] sm:gap-4",
                        d.soldOut && "opacity-55",
                      )}
                    >
                      <DishPhoto dish={d} className="aspect-square overflow-hidden rounded-xl bg-tea-soft" />
                      <div className="min-w-0">
                        <p className="font-semibold leading-tight">{label}</p>
                        <p className="text-sm font-bold text-clay sm:hidden">
                          {d.soldOut ? t("soldOut") : pr.main}
                        </p>
                      </div>
                      <p className="hidden text-right font-bold text-clay sm:block">
                        {d.soldOut ? t("soldOut") : pr.main}
                        {!d.soldOut && pr.sub && <span className="block text-xs font-medium text-muted">{pr.sub}</span>}
                      </p>
                      {qty(d.id, label, d.soldOut)}
                    </li>
                  );
                })}
              </ul>
              <div aria-live="polite" tabIndex={-1} data-error-anchor={errors.items ? "true" : undefined} className="outline-none">
                <ErrorText>{errors.items}</ErrorText>
              </div>
            </StepCard>

            <StepCard n={2} title={t("step2")}>
              <ChipRow role="group" aria-label={t("day")}>
                {days.map((iso) => (
                  <Chip key={iso} active={date === iso} onClick={() => setDate(iso)}>
                    {dayLabel(iso, td, locale)}
                  </Chip>
                ))}
              </ChipRow>
              <p className="mt-4 mb-1.5 text-[15px] font-semibold">{t("pickupTime")}</p>
              <ChipRow role="group" aria-label={t("pickupTime")}>
                {PICKUP_TIMES.map((x) => (
                  <Chip
                    key={x}
                    active={time === x}
                    disabled={isPast(x)}
                    aria-label={isPast(x) ? t("timePast", { time: x }) : undefined}
                    onClick={() => setTime(x)}
                  >
                    {x}
                  </Chip>
                ))}
              </ChipRow>
              <p className="mt-3 text-sm text-muted">{t("timeNote")}</p>
            </StepCard>

            <StepCard n={3} title={t("step3")}>
              <ChipRow role="group" aria-label={t("step3")}>
                <Chip active={how === "pickup"} onClick={() => setHow("pickup")}>
                  <IconBuildingStore size={18} aria-hidden />
                  {t("pickup")}
                </Chip>
                <Chip active={how === "deliver"} onClick={() => setHow("deliver")}>
                  <IconMoped size={18} aria-hidden />
                  {t("deliver")}
                </Chip>
              </ChipRow>
              {how === "deliver" && (
                <Field label={t("guesthouse")} error={errors.guesthouse} hint={t("deliverNote")}>
                  {(p) => (
                    <TextInput
                      {...p}
                      value={guesthouse}
                      onChange={(e) => {
                        setGuesthouse(e.target.value);
                        clearError("guesthouse");
                      }}
                      placeholder={t("guesthousePlaceholder")}
                      enterKeyHint="next"
                    />
                  )}
                </Field>
              )}
            </StepCard>

            <StepCard n={4} title={t("step4")}>
              <Field label={t("name")} error={errors.name}>
                {(p) => (
                  <TextInput
                    {...p}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearError("name");
                    }}
                    placeholder={t("namePlaceholder")}
                    autoComplete="name"
                    enterKeyHint="next"
                  />
                )}
              </Field>
              <PhoneField
                label={t("phone")}
                countryLabel={t("countryCode")}
                error={errors.phone}
                code={code}
                onCode={setCode}
                value={phone}
                onChange={(v) => {
                  setPhone(v);
                  clearError("phone");
                }}
                placeholder={t("phonePlaceholder")}
              />
              <Field label={t("note")} optional={t("optional")}>
                {(p) => (
                  <TextArea {...p} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("notePlaceholder")} maxLength={300} />
                )}
              </Field>
            </StepCard>
          </fieldset>
        </form>

        <SummaryPanel
          title={t("summary")}
          detailsLabel={t("showDetails")}
          keyLine={t("keyLine", { count, total: totalText })}
          details={details}
          action={
            <>
              <ErrorText>{saveError}</ErrorText>
              <Button type="submit" form="preorder-form" disabled={saving || paused} className="w-full">
                <IconBrandWhatsapp size={20} aria-hidden />
                {saving ? t("sending") : t("send")}
              </Button>
            </>
          }
        />
      </div>
    </div>
  );
}
