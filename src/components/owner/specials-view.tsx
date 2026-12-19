"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { IconChalkboard, IconEye, IconPlus, IconTrash } from "@tabler/icons-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, SelectInput, TextInput, focusFirstError } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { deleteEvent, saveEvent, saveSpecial } from "@/lib/data/repository";
import type { Special } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { addDays, formatDate, todayIso } from "@/lib/dates";
import { formatLkr, localized } from "@/lib/format";
import { Card, PageHeader } from "./ui";

export function SpecialsView() {
  const s = useDemoStore();
  if (!s) return <div aria-busy className="h-[60dvh]" />;
  return <Loaded />;
}

function Loaded() {
  const t = useTranslations("specials");
  const locale = useLocale();
  const toast = useToast();
  const s = useDemoStore()!;
  const today = todayIso();
  const current: Special | null = s.special && s.special.showUntil >= today ? s.special : null;

  // Special form: starts from what is posted now; the preview follows every keystroke.
  const [dish, setDish] = useState(current ? localized(current.title, "en") : "");
  const [line, setLine] = useState(current ? localized(current.note, "en") : "");
  const [price, setPrice] = useState(current ? String(current.priceLkr) : "");
  const [errors, setErrors] = useState<{ dish?: string; price?: string }>({});
  const specialRef = useRef<HTMLFormElement>(null);

  const postSpecial = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(price.replace(/[,\s]/g, ""));
    const errs: typeof errors = {};
    if (!dish.trim()) errs.dish = t("errDish");
    if (!(amount > 0)) errs.price = t("errPrice");
    setErrors(errs);
    if (errs.dish || errs.price) return focusFirstError(specialRef.current);
    const before = s.special;
    await saveSpecial({ title: { en: dish.trim() }, note: { en: line.trim() }, priceLkr: amount, showUntil: today });
    toast(t("toastPosted"), { undo: () => saveSpecial(before) });
  };

  // Events
  const events = s.events.filter((ev) => ev.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const [evDate, setEvDate] = useState(addDays(today, 1));
  const [evTitle, setEvTitle] = useState("");
  const [evText, setEvText] = useState("");
  const [evError, setEvError] = useState("");
  const eventRef = useRef<HTMLFormElement>(null);
  const dateLabel = (iso: string) =>
    formatDate(iso, locale, { weekday: "short", day: "numeric", month: "short" });

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) {
      setEvError(t("errEventName"));
      return focusFirstError(eventRef.current);
    }
    const ev = { id: `ev-${Date.now().toString(36)}`, date: evDate, title: { en: evTitle.trim() }, text: { en: evText.trim() } };
    await saveEvent(ev);
    setEvTitle("");
    setEvText("");
    toast(t("toastEventAdded"), { undo: () => deleteEvent(ev.id) });
  };

  return (
    <>
      <PageHeader
        title={t("title")}
        text={t("text")}
        action={
          <ButtonLink href="/" variant="outline" size="sm">
            <IconEye size={18} aria-hidden />
            {t("seeWebsite")}
          </ButtonLink>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <form ref={specialRef} onSubmit={postSpecial} noValidate>
            <h2 className="text-[26px]">{t("specialTitle")}</h2>
            <p className="text-sm text-muted">{t("specialNote")}</p>
            <Field label={t("dish")} error={errors.dish}>
              {(p) => (
                <TextInput
                  {...p}
                  value={dish}
                  onChange={(e) => {
                    setDish(e.target.value);
                    setErrors((x) => ({ ...x, dish: undefined }));
                  }}
                  placeholder={t("dishPlaceholder")}
                  enterKeyHint="next"
                />
              )}
            </Field>
            <Field label={t("line")}>
              {(p) => <TextInput {...p} value={line} onChange={(e) => setLine(e.target.value)} placeholder={t("linePlaceholder")} enterKeyHint="next" />}
            </Field>
            <Field label={t("price")} error={errors.price}>
              {(p) => (
                <TextInput
                  {...p}
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setErrors((x) => ({ ...x, price: undefined }));
                  }}
                  placeholder={t("pricePlaceholder")}
                  enterKeyHint="done"
                />
              )}
            </Field>
            <Button type="submit" className="mt-5 w-full sm:w-auto">
              <IconChalkboard size={20} aria-hidden />
              {t("post")}
            </Button>
          </form>
        </Card>

        {/* Chalkboard preview, the same arch board guests see on the home page. */}
        <div
          aria-label={t("preview")}
          role="group"
          className="rounded-t-[180px] rounded-b-[20px] border-2 border-night-line bg-night-deep px-6 pt-14 pb-9 text-center text-night-text md:px-8 md:pt-16"
        >
          <p className="font-hand text-3xl leading-none text-turmeric-2">{t("board")}</p>
          <p className="sr-only">{t("preview")}</p>
          <h3 className="mt-3 mb-2 text-3xl break-words text-cream">{dish.trim() || <span className="opacity-50">{t("previewEmpty")}</span>}</h3>
          <p className="break-words">{line}</p>
          <p className="mt-3 font-hand text-3xl text-turmeric-2">{formatLkr(Number(price.replace(/[,\s]/g, "")) || 0)}</p>
        </div>
      </div>

      <h2 className="mt-9 mb-3.5 text-[28px]">{t("eventsTitle")}</h2>
      {events.length === 0 ? (
        <p className="text-muted">{t("noEvents")}</p>
      ) : (
        <ul className="grid gap-2.5">
          {events.map((ev) => {
            const title = localized(ev.title, locale as "en");
            return (
              <li
                key={ev.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-[14px] border border-line bg-white px-4 py-3 sm:grid-cols-[110px_minmax(0,1fr)_auto]"
              >
                <b className="col-span-2 sm:col-span-1">{dateLabel(ev.date)}</b>
                <span className="min-w-0 break-words">
                  <b>{title}</b>
                  {ev.text.en && <> · {localized(ev.text, locale as "en")}</>}
                </span>
                <button
                  type="button"
                  aria-label={t("removeEvent", { title })}
                  onClick={() => {
                    void deleteEvent(ev.id);
                    toast(t("toastEventRemoved"), { undo: () => saveEvent(ev) });
                  }}
                  className="grid size-11 place-items-center rounded-full text-muted hover:bg-clay-soft hover:text-clay"
                >
                  <IconTrash size={20} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Card className="mt-4">
        <form ref={eventRef} onSubmit={addEvent} noValidate className="grid gap-x-3 md:grid-cols-[170px_minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-start">
          <h2 className="sr-only">{t("addEvent")}</h2>
          <Field label={t("eventDate")}>
            {(p) => (
              <SelectInput {...p} value={evDate} onChange={(e) => setEvDate(e.target.value)}>
                {Array.from({ length: 60 }, (_, i) => addDays(today, i)).map((iso) => (
                  <option key={iso} value={iso}>
                    {dateLabel(iso)}
                  </option>
                ))}
              </SelectInput>
            )}
          </Field>
          <Field label={t("eventName")} error={evError}>
            {(p) => (
              <TextInput
                {...p}
                value={evTitle}
                onChange={(e) => {
                  setEvTitle(e.target.value);
                  setEvError("");
                }}
                placeholder={t("eventNamePlaceholder")}
                enterKeyHint="next"
              />
            )}
          </Field>
          <Field label={t("eventText")}>
            {(p) => <TextInput {...p} value={evText} onChange={(e) => setEvText(e.target.value)} placeholder={t("eventTextPlaceholder")} enterKeyHint="done" />}
          </Field>
          <Button type="submit" variant="outline" className="mt-4 w-full md:mt-[2.15rem] md:w-auto">
            <IconPlus size={20} aria-hidden />
            {t("add")}
          </Button>
        </form>
      </Card>
    </>
  );
}
