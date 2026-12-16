"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { IconBrandGoogle, IconCheck, IconStarFilled } from "@tabler/icons-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorText, Field, TextArea, TextInput, focusFirstError } from "@/components/ui/form";
import { DishArt } from "@/components/ui/illustrations";
import { createFeedback } from "@/lib/data/repository";
import type { Restaurant } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { todayIso } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** One rating per phone per day: the date of the last rating is kept on this phone. */
export const RATED_KEY = "spice-rock-rated-on";
const ratedToday = () => {
  try {
    return localStorage.getItem(RATED_KEY) === todayIso();
  } catch {
    return false;
  }
};
const markRated = () => {
  try {
    localStorage.setItem(RATED_KEY, todayIso());
  } catch {}
};

const labels = ["", "veryPoor", "notGood", "okay", "good", "excellent"] as const;

export function RateMeal({ restaurant: serverRestaurant }: { restaurant: Restaurant }) {
  const t = useTranslations("rate");
  const live = useDemoStore();
  const r = live?.restaurant ?? serverRestaurant;
  // Checked once on load; rating in this visit shouldn't swap the screen to "already rated".
  const alreadyRated = useSyncExternalStore(
    () => () => {},
    ratedToday,
    () => false,
  );
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const pick = (n: number) => {
    setStars(n);
    setTouched(true);
    setError("");
    setSent(false);
    if (n >= 4) markRated();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const n = Math.min(5, Math.max(1, (stars || (dir > 0 ? 0 : 6)) + dir));
    pick(n);
    buttons.current[n - 1]?.focus();
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) {
      setError(t("errText"));
      focusFirstError(e.currentTarget as HTMLElement);
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      await createFeedback({ stars, text: text.trim(), phone: phone.trim() });
      markRated();
      setSent(true);
    } catch {
      setSaveError(t("errSave"));
    } finally {
      setSaving(false);
    }
  };

  if (alreadyRated && !touched) {
    return (
      <Shell>
        <div className="mx-auto mb-6 grid size-20 animate-pop place-items-center rounded-full bg-tea-soft text-tea">
          <IconCheck size={40} aria-hidden />
        </div>
        <h1 className="mb-3 text-[40px] md:text-5xl">{t("alreadyTitle")}</h1>
        <p className="text-lg text-muted">{t("alreadyText")}</p>
        <ButtonLink href="/" variant="outline" className="mt-7">
          {t("home")}
        </ButtonLink>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="mx-auto mb-6 aspect-[5/6] w-36 overflow-hidden rounded-t-full rounded-b-2xl md:w-40">
        <DishArt palette={["#E3ECE4", "#C9862E", "#1E4D3A"]} />
      </div>
      <h1 className="mb-3 text-[40px] md:text-5xl">{t("title")}</h1>
      <p className="text-lg text-muted">{t("lead")}</p>

      <div role="radiogroup" aria-label={t("rating")} onKeyDown={onKey} className="my-6 flex justify-center gap-1 sm:gap-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            ref={(el) => {
              buttons.current[n - 1] = el;
            }}
            type="button"
            role="radio"
            aria-checked={stars === n}
            aria-label={t("starsLabel", { count: n })}
            tabIndex={stars ? (stars === n ? 0 : -1) : n === 1 ? 0 : -1}
            onClick={() => pick(n)}
            className={cn(
              "grid size-14 place-items-center rounded-full transition-[transform,color] duration-200 hover:scale-110 sm:size-16",
              n <= stars ? "text-turmeric" : "text-star-off",
            )}
          >
            <IconStarFilled size={48} aria-hidden className="sm:size-14" />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-7 font-bold">
        {stars ? t(labels[stars]) : ""}
      </p>

      {stars >= 4 && (
        <div className="mt-6 animate-fade-up rounded-[20px] border border-line bg-card p-6 [animation-duration:.3s]">
          <h2 className="text-2xl">{t("happyTitle")}</h2>
          <p className="mt-1 mb-5 text-muted">{t("happyText")}</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={r.googleReviewUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-turmeric px-6 font-semibold text-ink hover:bg-turmeric-2"
            >
              <IconBrandGoogle size={20} aria-hidden />
              {t("google")}
            </a>
            <ButtonLink href="/" variant="outline">
              {t("later")}
            </ButtonLink>
          </div>
        </div>
      )}

      {stars > 0 && stars <= 3 && !sent && (
        <form noValidate onSubmit={send} className="mt-6 animate-fade-up rounded-[20px] border border-line bg-card p-5 text-left [animation-duration:.3s] md:p-6">
          <h2 className="text-2xl">{t("sorryTitle")}</h2>
          <p className="mt-1 text-muted">{t("sorryText")}</p>
          <Field label={t("what")} error={error}>
            {(p) => (
              <TextArea
                {...p}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setError("");
                }}
                placeholder={t("whatPlaceholder")}
                maxLength={1000}
              />
            )}
          </Field>
          <Field label={t("phone")} optional={t("optional")}>
            {(p) => (
              <TextInput
                {...p}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+44 7700 900123"
              />
            )}
          </Field>
          <ErrorText>{saveError}</ErrorText>
          <Button type="submit" disabled={saving} className="mt-5 w-full sm:w-auto">
            {t("send")}
          </Button>
        </form>
      )}

      {sent && (
        <div role="status" className="mt-6 animate-fade-up rounded-[20px] border border-line bg-card p-6 [animation-duration:.3s]">
          <div className="mx-auto mb-4 grid size-[72px] animate-pop place-items-center rounded-full bg-tea-soft text-tea">
            <IconCheck size={36} aria-hidden />
          </div>
          <h2 className="text-2xl">{t("sentTitle")}</h2>
          <p className="mt-1 text-muted">{t("sentText")}</p>
          <ButtonLink href="/" variant="outline" className="mt-5">
            {t("home")}
          </ButtonLink>
        </div>
      )}

      <p className="mt-8 text-sm text-muted">{t("footnote")}</p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-[720px] px-4 pt-8 pb-28 text-center md:pt-14">{children}</div>;
}
