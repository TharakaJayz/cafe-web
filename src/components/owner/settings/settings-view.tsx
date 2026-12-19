"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { IconBeach, IconLock, IconTrash, IconUser, IconUserPlus } from "@tabler/icons-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Stepper, Switch, TextInput, focusFirstError } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { phoneDigits } from "@/lib/booking";
import { removeStaffMember, resetDemoData, saveSettings, saveStaffMember } from "@/lib/data/repository";
import { slotGroups, type BookingSlots, type Closure, type OpeningHours, type SlotGroup } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { addDays, formatDate, todayIso } from "@/lib/dates";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { cn } from "@/lib/utils";
import { useRole } from "../role-provider";
import { Card, PageHeader } from "../ui";
import { QrCodes } from "./qr-codes";

export function SettingsView() {
  const { isOwner } = useRole();
  const s = useDemoStore();
  if (!isOwner) return <Locked />;
  if (!s) return <div aria-busy className="h-[60dvh]" />;
  return <Loaded />;
}

function Locked() {
  const t = useTranslations("settings.locked");
  return (
    <div className="mx-auto mt-10 max-w-md text-center md:mt-20">
      <div className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-sand text-sand-ink">
        <IconLock size={30} aria-hidden />
      </div>
      <h1 className="text-[30px] md:text-4xl">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("text")}</p>
      <ButtonLink href="/owner" className="mt-6">
        {t("back")}
      </ButtonLink>
    </div>
  );
}

function Loaded() {
  const t = useTranslations("settings");
  const toast = useToast();
  const r = useDemoStore()!.restaurant;
  // Bumped after "Reset demo data" so every card starts again from the fresh values.
  const [version, setVersion] = useState(0);

  return (
    <>
      <PageHeader title={t("title")} text={t("text")} />
      <div className="grid gap-4 md:gap-5" key={version}>
        <div className="grid gap-4 md:gap-5 xl:grid-cols-2 xl:items-start">
          <HoursCard hours={r.hours} closures={r.closures} />
          <div className="grid gap-4 md:gap-5">
            <BookingsCard slots={r.slots} max={r.maxGuestsPerSlot} whatsapp={r.whatsapp} />
            <RatesCard rates={r.rates} />
          </div>
        </div>
        <QrCodes restaurantName={r.name} />
        <div className="grid gap-4 md:gap-5 xl:grid-cols-2 xl:items-start">
          <StaffCard />
          <DetailsCard name={r.name} address={r.address} instagram={r.instagram ?? ""} />
        </div>
        {!isFirebaseConfigured && (
          <Card>
            <h2 className="mb-1 text-2xl">{t("demo.title")}</h2>
            <p className="mb-4 text-muted">{t("demo.text")}</p>
            <Button
              variant="outline"
              onClick={async () => {
                await resetDemoData();
                setVersion((v) => v + 1);
                toast(t("demo.done"));
              }}
            >
              {t("demo.button")}
            </Button>
          </Card>
        )}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------------------------

function CardTitle({ children, text }: { children: React.ReactNode; text?: React.ReactNode }) {
  return (
    <>
      <h2 className="mb-1 text-2xl">{children}</h2>
      {text && <p className="mb-3 text-muted">{text}</p>}
    </>
  );
}

function weekday(day: number, locale: string) {
  // 1 Jan 2024 was a Monday, and the data counts Monday as 0.
  return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, 1 + day, 12)),
  );
}

function HoursCard({ hours, closures }: { hours: OpeningHours[]; closures: Closure[] }) {
  const t = useTranslations("settings.hours");
  const locale = useLocale();
  const toast = useToast();
  const [rows, setRows] = useState(hours);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const patch = (day: number, change: Partial<OpeningHours>) =>
    setRows((all) => all.map((h) => (h.day === day ? { ...h, ...change } : h)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<number, string> = {};
    for (const h of rows) {
      if (!h.closed && (!h.opens || !h.closes || h.closes <= h.opens)) errs[h.day] = t("errTimes");
    }
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirstError(formRef.current);
    const before = hours;
    await saveSettings({ hours: rows });
    toast(t("saved"), { undo: () => saveSettings({ hours: before }) });
  };

  // Holiday closures
  const [adding, setAdding] = useState(false);
  const [from, setFrom] = useState(addDays(todayIso(), 1));
  const [to, setTo] = useState(addDays(todayIso(), 1));
  const [note, setNote] = useState("");
  const [closureError, setClosureError] = useState("");
  const closureRef = useRef<HTMLFormElement>(null);
  const today = todayIso();
  const upcoming = closures.filter((c) => c.to >= today).sort((a, b) => a.from.localeCompare(b.from));
  const short = (iso: string) => formatDate(iso, locale, { day: "numeric", month: "short" });
  const range = (c: Closure) => (c.from === c.to ? short(c.from) : `${short(c.from)} – ${short(c.to)}`);

  const addClosure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to || to < from) {
      setClosureError(t("errRange"));
      return focusFirstError(closureRef.current);
    }
    const closure: Closure = { id: `c-${Date.now().toString(36)}`, from, to, note: note.trim() || undefined };
    const before = closures;
    await saveSettings({ closures: [...closures, closure] });
    setAdding(false);
    setNote("");
    setClosureError("");
    toast(t("closureAdded"), { undo: () => saveSettings({ closures: before }) });
  };

  const removeClosure = async (c: Closure) => {
    const before = closures;
    await saveSettings({ closures: closures.filter((x) => x.id !== c.id) });
    toast(t("closureRemoved"), { undo: () => saveSettings({ closures: before }) });
  };

  return (
    <Card>
      <CardTitle>{t("title")}</CardTitle>
      <form ref={formRef} onSubmit={save} noValidate>
        <ul className="grid gap-2">
          {rows.map((h) => {
            const day = weekday(h.day, locale);
            return (
              <li
                key={h.day}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-line py-2 last:border-0 sm:grid-cols-[100px_auto_minmax(0,1fr)]"
              >
                <span className="font-semibold">{day}</span>
                <div className="flex items-center gap-2 justify-self-end sm:order-2 sm:justify-self-start">
                  <span className="text-sm text-muted" aria-hidden>
                    {h.closed ? t("closed") : t("open")}
                  </span>
                  <Switch checked={!h.closed} onChange={(on) => patch(h.day, { closed: !on })} label={t("openSwitch", { day })} />
                </div>
                {!h.closed && (
                  <div className="col-span-2 grid grid-cols-2 gap-2 sm:order-3 sm:col-span-1">
                    <TextInput
                      type="time"
                      aria-label={t("opens", { day })}
                      value={h.opens}
                      onChange={(e) => patch(h.day, { opens: e.target.value })}
                      aria-invalid={errors[h.day] ? true : undefined}
                      className="h-11 min-w-0 px-2"
                    />
                    <TextInput
                      type="time"
                      aria-label={t("closes", { day })}
                      value={h.closes}
                      onChange={(e) => patch(h.day, { closes: e.target.value })}
                      aria-invalid={errors[h.day] ? true : undefined}
                      className="h-11 min-w-0 px-2"
                    />
                  </div>
                )}
                {errors[h.day] && (
                  <p role="alert" className="col-span-full order-last text-sm font-semibold text-clay-ink">
                    {day}: {errors[h.day]}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <Button type="submit" variant="dark" size="sm" className="mt-4 min-h-11">
          {t("save")}
        </Button>
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <h3 className="mb-1 font-sans text-lg font-bold">{t("holidays")}</h3>
        <p className="mb-3 text-sm text-muted">{t("holidaysText")}</p>
        {upcoming.length > 0 && (
          <ul className="mb-3 grid gap-2">
            {upcoming.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl bg-sand/60 px-4 py-2">
                <span className="min-w-0">
                  <b>{range(c)}</b>
                  {c.note && <span className="text-muted"> · {c.note}</span>}
                </span>
                <button
                  type="button"
                  onClick={() => removeClosure(c)}
                  aria-label={t("removeClosure", { range: range(c) })}
                  className="grid size-11 shrink-0 place-items-center rounded-full text-clay hover:bg-clay-soft"
                >
                  <IconTrash size={20} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {adding ? (
          <form ref={closureRef} onSubmit={addClosure} noValidate className="grid gap-3 rounded-[16px] border border-line p-4">
            <div className="grid gap-3 min-[400px]:grid-cols-2">
              <Field label={t("from")}>
                {(p) => (
                  <TextInput
                    {...p}
                    type="date"
                    min={today}
                    value={from}
                    onChange={(e) => {
                      setFrom(e.target.value);
                      if (to < e.target.value) setTo(e.target.value);
                    }}
                  />
                )}
              </Field>
              <Field label={t("to")} error={closureError}>
                {(p) => <TextInput {...p} type="date" min={from || today} value={to} onChange={(e) => setTo(e.target.value)} />}
              </Field>
            </div>
            <Field label={t("note")} optional={t("optional")}>
              {(p) => <TextInput {...p} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("notePlaceholder")} />}
            </Field>
            <div className="flex gap-2">
              <Button type="submit" variant="dark" size="sm" className="min-h-11">
                {t("addClosure")}
              </Button>
              <Button type="button" variant="ghost" size="sm" className="min-h-11" onClick={() => setAdding(false)}>
                {t("cancel")}
              </Button>
            </div>
          </form>
        ) : (
          <Button type="button" variant="outline" size="sm" className="min-h-11" onClick={() => setAdding(true)}>
            <IconBeach size={18} aria-hidden />
            {t("addHoliday")}
          </Button>
        )}
      </div>
    </Card>
  );
}

const slotChoices: Record<SlotGroup, string[]> = {
  lunch: ["11:30", "12:00", "12:30", "13:00", "13:30", "14:00"],
  sunset: ["16:30", "17:00", "17:30", "18:00", "18:30"],
  dinner: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30"],
};

const validWhatsapp = (v: string) => /^\+?[\d\s()-]+$/.test(v.trim()) && phoneDigits(v) >= 9;

function BookingsCard({ slots, max, whatsapp }: { slots: BookingSlots; max: number; whatsapp: string }) {
  const t = useTranslations("settings.bookings");
  const toast = useToast();
  const [picked, setPicked] = useState(slots);
  const [limit, setLimit] = useState(max);
  const [wa, setWa] = useState(whatsapp);
  const [errors, setErrors] = useState<{ slots?: string; wa?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);

  const toggle = (group: SlotGroup, time: string) =>
    setPicked((p) => ({
      ...p,
      [group]: p[group].includes(time) ? p[group].filter((x) => x !== time) : [...p[group], time].sort(),
    }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (slotGroups.every((g) => picked[g].length === 0)) errs.slots = t("errSlots");
    if (!validWhatsapp(wa)) errs.wa = t("errWhatsapp");
    setErrors(errs);
    if (errs.slots || errs.wa) return focusFirstError(formRef.current);
    const before = { slots, maxGuestsPerSlot: max, whatsapp };
    await saveSettings({ slots: picked, maxGuestsPerSlot: limit, whatsapp: wa.trim() });
    toast(t("saved"), { undo: () => saveSettings(before) });
  };

  return (
    <Card>
      <CardTitle>{t("title")}</CardTitle>
      <form ref={formRef} onSubmit={save} noValidate className="grid gap-4">
        <div>
          <p className="mb-2 font-semibold">{t("max")}</p>
          <Stepper
            value={limit}
            min={4}
            max={80}
            onChange={setLimit}
            label={t("max")}
            decreaseLabel={t("fewer")}
            increaseLabel={t("more")}
          />
        </div>

        <div role="group" aria-label={t("slots")} aria-describedby={errors.slots ? "slots-error" : undefined}>
          <p className="mb-1 font-semibold">{t("slots")}</p>
          <p className="mb-2 text-sm text-muted">{t("slotsText")}</p>
          <div className="grid gap-3">
            {slotGroups.map((g) => (
              <div key={g}>
                <p className="mb-1.5 text-sm font-semibold text-muted">{t(`group.${g}`)}</p>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set([...slotChoices[g], ...picked[g]]))
                    .sort()
                    .map((time) => {
                      const on = picked[g].includes(time);
                      return (
                        <button
                          key={time}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(g, time)}
                          className={cn(
                            "min-h-11 min-w-[72px] rounded-full border-[1.5px] px-3 font-semibold transition-colors",
                            on ? "border-tea bg-tea text-white" : "border-line bg-white text-ink hover:bg-tea-soft",
                          )}
                        >
                          {time}
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
          {errors.slots && (
            <p id="slots-error" role="alert" className="mt-2 text-sm font-semibold text-clay-ink">
              {errors.slots}
            </p>
          )}
        </div>

        <Field label={t("whatsapp")} error={errors.wa}>
          {(p) => (
            <TextInput
              {...p}
              type="tel"
              inputMode="tel"
              autoComplete="off"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              placeholder="+94 77 123 4567"
            />
          )}
        </Field>
        <div>
          <Button type="submit" variant="dark" size="sm" className="min-h-11">
            {t("save")}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function RatesCard({ rates }: { rates: { USD: number; EUR: number } }) {
  const t = useTranslations("settings.rates");
  const toast = useToast();
  const [usd, setUsd] = useState(String(rates.USD));
  const [eur, setEur] = useState(String(rates.EUR));
  const [errors, setErrors] = useState<{ usd?: string; eur?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);
  const num = (v: string) => Number(v.replace(/[,\s]/g, ""));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!(num(usd) > 0)) errs.usd = t("err");
    if (!(num(eur) > 0)) errs.eur = t("err");
    setErrors(errs);
    if (errs.usd || errs.eur) return focusFirstError(formRef.current);
    const before = rates;
    await saveSettings({ rates: { USD: num(usd), EUR: num(eur) } });
    toast(t("saved"), { undo: () => saveSettings({ rates: before }) });
  };

  return (
    <Card>
      <CardTitle text={t("text")}>{t("title")}</CardTitle>
      <form ref={formRef} onSubmit={save} noValidate>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("usd")} error={errors.usd}>
            {(p) => <TextInput {...p} inputMode="decimal" value={usd} onChange={(e) => setUsd(e.target.value)} />}
          </Field>
          <Field label={t("eur")} error={errors.eur}>
            {(p) => <TextInput {...p} inputMode="decimal" value={eur} onChange={(e) => setEur(e.target.value)} />}
          </Field>
        </div>
        <Button type="submit" variant="dark" size="sm" className="mt-4 min-h-11">
          {t("save")}
        </Button>
      </form>
    </Card>
  );
}

function StaffCard() {
  const t = useTranslations("settings.staff");
  const toast = useToast();
  const staff = useDemoStore()!.staff;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!name.trim()) errs.name = t("errName");
    if (!validWhatsapp(phone)) errs.phone = t("errPhone");
    setErrors(errs);
    if (errs.name || errs.phone) return focusFirstError(formRef.current);
    // TODO(firebase): creating the staff login (invite by phone/email) needs a Cloud Function.
    // For now this saves the person in the staff list so the owner can see who has access.
    const member = { id: `s-${Date.now().toString(36)}`, name: name.trim(), phone: phone.trim(), job: t("defaultJob") };
    await saveStaffMember(member);
    setName("");
    setPhone("");
    toast(t("added", { name: member.name }), { undo: () => removeStaffMember(member.id) });
  };

  const remove = async (id: string) => {
    const member = staff.find((m) => m.id === id);
    if (!member) return;
    await removeStaffMember(id);
    toast(t("removed", { name: member.name }), { undo: () => saveStaffMember(member) });
  };

  return (
    <Card>
      <CardTitle>{t("title")}</CardTitle>
      {staff.length === 0 ? (
        <p className="mb-3 text-muted">{t("empty")}</p>
      ) : (
        <ul className="mb-3 grid gap-2">
          {staff.map((m) => (
            <li key={m.id} className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-sand/60 px-3 py-2">
              <span className="grid size-10 place-items-center rounded-full bg-white text-tea">
                <IconUser size={20} aria-hidden />
              </span>
              <span className="min-w-0">
                <b className="block truncate">{m.name}</b>
                <span className="block truncate text-sm text-muted">
                  {m.job} · {m.phone}
                </span>
              </span>
              <button
                type="button"
                onClick={() => remove(m.id)}
                aria-label={t("remove", { name: m.name })}
                className="grid size-11 place-items-center rounded-full text-clay hover:bg-clay-soft"
              >
                <IconTrash size={20} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mb-4 text-sm text-muted">{t("note")}</p>
      <form ref={formRef} onSubmit={add} noValidate className="grid gap-3">
        <Field label={t("name")} error={errors.name}>
          {(p) => <TextInput {...p} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field label={t("phone")} error={errors.phone}>
          {(p) => (
            <TextInput
              {...p}
              type="tel"
              inputMode="tel"
              autoComplete="off"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+94 77 123 4567"
            />
          )}
        </Field>
        <div>
          <Button type="submit" variant="dark" size="sm" className="min-h-11">
            <IconUserPlus size={18} aria-hidden />
            {t("add")}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function DetailsCard({ name, address, instagram }: { name: string; address: string; instagram: string }) {
  const t = useTranslations("settings.details");
  const toast = useToast();
  const [n, setN] = useState(name);
  const [a, setA] = useState(address);
  const [ig, setIg] = useState(instagram);
  const [errors, setErrors] = useState<{ name?: string; address?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!n.trim()) errs.name = t("errName");
    if (!a.trim()) errs.address = t("errAddress");
    setErrors(errs);
    if (errs.name || errs.address) return focusFirstError(formRef.current);
    const before = { name, address, instagram: instagram || undefined };
    await saveSettings({ name: n.trim(), address: a.trim(), instagram: ig.trim().replace(/^@/, "") || undefined });
    toast(t("saved"), { undo: () => saveSettings(before) });
  };

  return (
    <Card>
      <CardTitle>{t("title")}</CardTitle>
      <form ref={formRef} onSubmit={save} noValidate className="grid gap-3">
        <Field label={t("name")} error={errors.name}>
          {(p) => <TextInput {...p} value={n} onChange={(e) => setN(e.target.value)} />}
        </Field>
        <Field label={t("address")} error={errors.address}>
          {(p) => <TextInput {...p} autoComplete="off" value={a} onChange={(e) => setA(e.target.value)} />}
        </Field>
        <Field label={t("instagram")} optional={t("optional")}>
          {(p) => <TextInput {...p} autoComplete="off" value={ig} onChange={(e) => setIg(e.target.value)} placeholder="spicerock.ella" />}
        </Field>
        <div>
          <Button type="submit" variant="dark" size="sm" className="min-h-11">
            {t("save")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
