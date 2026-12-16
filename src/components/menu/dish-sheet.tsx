"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { IconInfoCircle, IconX } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { DishPhoto } from "@/components/guest/dish-card";
import type { Locale } from "@/i18n/locales";
import type { Dish } from "@/lib/data/types";
import { localized } from "@/lib/format";
import { Tags } from "./menu-view";

/** Bottom sheet on phones, centred dialog on larger screens. */
export function DishSheet({
  dish,
  locale,
  price,
  onClose,
}: {
  dish: Dish;
  locale: Locale;
  price: { main: string; sub: string | null };
  onClose: () => void;
}) {
  const t = useTranslations("menu");
  const tc = useTranslations("categories");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const name = localized(dish.name, locale);
  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-night/55 md:items-center md:justify-center md:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={name}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full animate-fade-up overflow-auto rounded-t-[28px] bg-cream md:grid md:max-w-[860px] md:grid-cols-2 md:rounded-[28px]"
      >
        <div className="relative">
          <DishPhoto
            dish={dish}
            className="aspect-[4/3] overflow-hidden bg-tea-soft md:aspect-auto md:h-full md:min-h-[420px]"
          />
          <span
            className="absolute top-2 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-white/70 md:hidden"
            aria-hidden
          />
        </div>
        <div className="relative p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-9">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-card"
          >
            <IconX size={20} aria-hidden />
          </button>
          <Tags dish={dish} />
          <h2 className="mt-3 mb-2 pr-12 text-3xl md:text-4xl">{name}</h2>
          <p className="text-muted">{localized(dish.description, locale)}</p>
          <dl className="my-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
            <dt className="text-muted">{t("price")}</dt>
            <dd className="font-bold text-clay">
              {price.main} {price.sub && <span className="font-medium text-muted">· {price.sub}</span>}
            </dd>
            <dt className="text-muted">{t("spice")}</dt>
            <dd className="font-semibold">
              {dish.spice ? "●".repeat(dish.spice) + "○".repeat(3 - dish.spice) : t("notSpicy")}
            </dd>
            <dt className="text-muted">{t("allergens")}</dt>
            <dd className="font-semibold">{dish.allergens.length ? dish.allergens.join(", ") : t("none")}</dd>
            <dt className="text-muted">Category</dt>
            <dd className="font-semibold">{tc(dish.category)}</dd>
          </dl>
          {dish.soldOut && (
            <p className="mb-4 flex gap-2 rounded-2xl bg-clay-soft p-4 text-[15px] text-[#7A2F14]">
              <IconInfoCircle size={20} aria-hidden className="shrink-0" />
              {t("soldOutNote")}
            </p>
          )}
          <Button onClick={onClose} className="w-full md:w-auto">
            {t("back")}
          </Button>
        </div>
      </div>
    </div>
  );
}
