"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconAlertCircle, IconBrandWhatsapp, IconCalendar, IconDoorOff } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  Banner,
  ChipRow,
  ErrorText,
  Field,
  SelectInput,
  StepCard,
  Stepper,
  Switch,
  TextArea,
  TextInput,
  focusFirstError,
} from "@/components/ui/form";
import { SummaryLine, SummaryPanel } from "@/components/ui/summary-panel";
import {
  MAX_ONLINE_GUESTS,
  bookingMessage,
  isClosedOn,
  joinPhone,
  nextDays,
  openPendingTab,
  slotState,
  validateBooking,
  type BookingErrors,
} from "@/lib/booking";
import { createBooking } from "@/lib/data/repository";
import type { Booking, Restaurant } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { addDays, longDate, shortDay, todayIso } from "@/lib/dates";
import { openState, whatsappLink } from "@/lib/format";
import { cn } from "@/lib/utils";
import { dayLabel } from "./day-label";

export const countryCodes = [
  ["🇱🇰", "+94"],
  ["🇬🇧", "+44"],
  ["🇩🇪", "+49"],
  ["🇷🇺", "+7"],
  ["🇫🇷", "+33"],
  ["🇨🇳", "+86"],
  ["🇳🇱", "+31"],
  ["🇮🇳", "+91"],
  ["🇦🇺", "+61"],
  ["🇺🇸", "+1"],
] as const;

export const LAST_BOOKING_KEY = "spice-rock-last-booking";

export function BookForm({ restaurant: serverRestaurant }: { restaurant: Restaurant }) {
  const t = useTranslations("book");
  const td = useTranslations("dates");
  const locale = useLocale();
  const router = useRouter();
  const live = useDemoStore();
  const r = live?.restaurant ?? serverRestaurant;
  const bookings = useMemo(() => live?.bookings ?? [], [live]);
  const formRef = useRef<HTMLFormElement>(null);

  const today = todayIso();
  const days = nextDays(7);
  const [date, setDate] = useState(today);
  const [otherOpen, setOtherOpen] = useState(false);
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [sunset, setSunset] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("+94");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<BookingErrors>({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const closedDay = isClosedOn(r, date);
  const tonightFull = r.status.fullyBookedTonight && date === today;
  const closedNow = date === today && !openState(r).open;
  const label = (iso: string) => dayLabel(iso, td, locale);

  const groups = (["lunch", "sunset", "dinner"] as const)
    .map((g) => ({
      id: g,
      times: r.slots[g].filter((x) => !(tonightFull && x >= "17:00")),
    }))
    .filter((g) => g.times.length > 0);
  const stateOf = (x: string) => slotState(r, bookings, date, x, guests);
  const anyFree = !closedDay && groups.some((g) => g.times.some((x) => stateOf(x) === "free"));

  const clearError = (key: keyof BookingErrors) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  const pickDate = (iso: string) => {
    setDate(iso);
    setTime("");
  };
  const changeGuests = (n: number) => {
    setGuests(n);
    if (time && slotState(r, bookings, date, time, n) !== "free") setTime("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError("");
    const errs = validateBooking(
      { time, name, phone },
      { time: t("errTime"), name: t("errName"), phone: t("errPhone") },
    );
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return focusFirstError(formRef.current);

    setSaving(true);
    const tab = openPendingTab();
    try {
      const booking: Booking = await createBooking({
        name: name.trim(),
        phone: joinPhone(code, phone),
        date,
        time,
        guests,
        sunset,
        note: note.trim(),
      });
      try {
        sessionStorage.setItem(LAST_BOOKING_KEY, JSON.stringify(booking));
      } catch {}
      tab.go(whatsappLink(r.whatsapp, bookingMessage(booking, r.name)));
      router.push(`/book/sent?ref=${encodeURIComponent(booking.ref)}`);
    } catch {
      tab.cancel();
      setSaving(false);
      setSaveError(t("errSave"));
    }
  };

  const whenText = time ? `${shortDay(date, locale)} · ${time}` : t("notPicked");
  const details = (
    <div>
      <SummaryLine label={t("day")}>{longDate(date, locale)}</SummaryLine>
      <SummaryLine label={t("time")}>{time || t("notPicked")}</SummaryLine>
      <SummaryLine label={t("peopleLabel")}>{guests}</SummaryLine>
      <SummaryLine label={t("sunsetLabel")}>{sunset ? t("yes") : t("no")}</SummaryLine>
      <SummaryLine label={t("nameLabel")}>{name.trim() || "–"}</SummaryLine>
    </div>
  );
  const action = (
    <>
      <ErrorText>{saveError}</ErrorText>
      <Button type="submit" form="book-form" disabled={saving} className="w-full">
        <IconBrandWhatsapp size={20} aria-hidden />
        {saving ? t("sending") : t("send")}
      </Button>
    </>
  );

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-56 md:px-8 md:pt-8 lg:pb-24">
      <h1 className="text-[40px] md:text-[56px]">{t("title")}</h1>
      <p className="mt-2 mb-6 text-muted">{t("intro")}</p>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        <form id="book-form" ref={formRef} noValidate onSubmit={submit}>
          {tonightFull && (
            <Banner icon={<IconAlertCircle size={20} aria-hidden />}>
              <b>{t("fullTonight")}</b> {t("fullTonightText")}
            </Banner>
          )}
          {closedNow && !closedDay && (
            <Banner icon={<IconDoorOff size={20} aria-hidden />}>{t("closedNow")}</Banner>
          )}

          <StepCard n={1} title={t("step1")}>
            <ChipRow role="group" aria-label={t("step1")}>
              {days.map((iso) => {
                const closed = isClosedOn(r, iso);
                return (
                  <Chip
                    key={iso}
                    active={date === iso}
                    disabled={closed}
                    aria-label={closed ? t("closedChip", { day: label(iso) }) : undefined}
                    onClick={() => {
                      pickDate(iso);
                      setOtherOpen(false);
                    }}
                  >
                    {label(iso)}
                  </Chip>
                );
              })}
              <Chip active={otherOpen || !days.includes(date)} onClick={() => setOtherOpen(true)}>
                <IconCalendar size={16} aria-hidden />
                {!days.includes(date) ? shortDay(date, locale) : t("otherDate")}
              </Chip>
            </ChipRow>
            {otherOpen && (
              <Field label={t("otherDateLabel")} className="mt-2 max-w-xs">
                {(p) => (
                  <TextInput
                    {...p}
                    type="date"
                    min={addDays(today, 7)}
                    max={addDays(today, 120)}
                    value={days.includes(date) ? "" : date}
                    onChange={(e) => e.target.value && pickDate(e.target.value)}
                  />
                )}
              </Field>
            )}
            {closedDay && <Banner className="mt-4 mb-0">{t("closedDay")}</Banner>}
          </StepCard>

          <StepCard n={2} title={t("step2")}>
            <div
              tabIndex={-1}
              data-error-anchor={errors.time ? "true" : undefined}
              aria-describedby={errors.time ? "time-error" : undefined}
              className="outline-none"
            >
              {!closedDay &&
                groups.map((g) => (
                  <div key={g.id} className="mt-3 first:mt-0">
                    <p className="mb-1.5 text-[15px] font-semibold">
                      {t(g.id)} {g.id === "sunset" && <span className="font-normal text-muted">· {t("sunsetNote")}</span>}
                    </p>
                    <ChipRow role="group" aria-label={t(g.id)}>
                      {g.times.map((x) => {
                        const st = stateOf(x);
                        return (
                          <Chip
                            key={x}
                            active={time === x}
                            disabled={st !== "free"}
                            aria-label={st === "full" ? t("timeFull", { time: x }) : st === "past" ? t("timePast", { time: x }) : undefined}
                            onClick={() => {
                              setTime(x);
                              clearError("time");
                            }}
                          >
                            {x}
                          </Chip>
                        );
                      })}
                    </ChipRow>
                  </div>
                ))}
            </div>
            {!closedDay && !anyFree && <p className="mt-3 font-semibold text-clay">{t("noTimes")}</p>}
            <div aria-live="polite">
              <ErrorText id="time-error">{errors.time}</ErrorText>
            </div>
            <p className="mt-3 text-sm text-muted">{t("fullNote")}</p>
          </StepCard>

          <StepCard n={3} title={t("step3")}>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Stepper
                label={t("people")}
                value={guests}
                min={1}
                max={MAX_ONLINE_GUESTS}
                onChange={changeGuests}
                decreaseLabel={t("fewer")}
                increaseLabel={t("more")}
              />
              <p className="text-sm text-muted">
                {guests >= MAX_ONLINE_GUESTS ? (
                  <>
                    {t("moreThan")}{" "}
                    <a
                      href={whatsappLink(r.whatsapp)}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex min-h-11 items-center font-semibold text-tea underline"
                    >
                      {t("messageUs")}
                    </a>
                  </>
                ) : (
                  t("upTo")
                )}
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between gap-4 border-t border-dashed border-line pt-4">
              <div>
                <p className="font-bold">{t("sunsetTitle")}</p>
                <p className="text-sm text-muted">{t("sunsetText")}</p>
              </div>
              <Switch checked={sunset} onChange={setSunset} label={t("sunsetTitle")} />
            </div>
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
            <Field label={t("phone")} error={errors.phone}>
              {(p) => (
                <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-2.5">
                  <SelectInput aria-label={t("countryCode")} value={code} onChange={(e) => setCode(e.target.value)}>
                    {countryCodes.map(([flag, c]) => (
                      <option key={c} value={c}>
                        {flag} {c}
                      </option>
                    ))}
                  </SelectInput>
                  <TextInput
                    {...p}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    enterKeyHint="next"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearError("phone");
                    }}
                    placeholder={t("phonePlaceholder")}
                  />
                </div>
              )}
            </Field>
            <Field label={t("note")} optional={t("optional")}>
              {(p) => (
                <TextArea
                  {...p}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t("notePlaceholder")}
                  maxLength={300}
                />
              )}
            </Field>
          </StepCard>
        </form>

        <SummaryPanel
          title={t("summary")}
          detailsLabel={t("showDetails")}
          keyLine={
            <span className={cn(!time && "text-muted")}>
              {time ? t("keyLine", { day: shortDay(date, locale), time, count: guests }) : whenText}
            </span>
          }
          details={details}
          action={action}
          footer={<p className="mt-3 text-sm text-muted">{t("sendNote")}</p>}
        />
      </div>
    </div>
  );
}
