"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { IconChevronDown, IconChevronUp, IconPencil, IconPlus } from "@tabler/icons-react";
import { DishPhoto } from "@/components/guest/dish-card";
import { Tags } from "@/components/menu/menu-view";
import { ButtonLink } from "@/components/ui/button";
import { Switch } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/i18n/locales";
import { saveDish, setSoldOut } from "@/lib/data/repository";
import { categoryIds, type Dish } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { formatLkr, localized } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Card, PageHeader } from "./ui";
import { useRole } from "./role-provider";

export function MenuAdminView() {
  const t = useTranslations("ownerMenu");
  const tc = useTranslations("categories");
  const locale = useLocale() as Locale;
  const toast = useToast();
  const { isOwner } = useRole();
  const s = useDemoStore();

  if (!s) return <div aria-busy className="h-[60dvh]" />;

  const toggle = (d: Dish, available: boolean) => {
    const soldOut = !available;
    void setSoldOut(d.id, soldOut);
    toast(t(soldOut ? "toastSoldOut" : "toastAvailable", { name: localized(d.name, locale) }), {
      undo: () => setSoldOut(d.id, !soldOut),
    });
  };

  // Swap the order numbers of two neighbours in the same category.
  const move = async (list: Dish[], index: number, by: -1 | 1) => {
    const a = list[index];
    const b = list[index + by];
    if (!b) return;
    await Promise.all([saveDish({ ...a, order: b.order }), saveDish({ ...b, order: a.order })]);
  };

  return (
    <>
      <PageHeader
        title={t("title")}
        text={t("text")}
        action={
          // Creating a dish needs the owner's pricing rights (see firestore.rules).
          isOwner && (
            <ButtonLink href="/owner/menu/new">
              <IconPlus size={20} aria-hidden />
              {t("add")}
            </ButtonLink>
          )
        }
      />

      {categoryIds.map((c) => {
        const dishes = s.dishes.filter((d) => d.category === c).sort((a, b) => a.order - b.order);
        if (!dishes.length) return null;
        return (
          <section key={c} aria-labelledby={`cat-${c}`} className="mb-8">
            <h2 id={`cat-${c}`} className="mb-3 text-[26px]">
              {tc(c)} <span className="font-sans text-base font-medium text-muted">· {t("dishCount", { count: dishes.length })}</span>
            </h2>
            <ul className="grid gap-2.5">
              {dishes.map((d, i) => {
                const name = localized(d.name, locale);
                return (
                  <li key={d.id}>
                    <Card
                      className={cn(
                        "grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 p-3 sm:grid-cols-[72px_minmax(0,1fr)_auto_auto_auto_auto] sm:gap-x-4 md:p-3.5",
                        d.soldOut && "bg-white/70",
                      )}
                    >
                      <DishPhoto dish={d} className="aspect-square overflow-hidden rounded-[10px] bg-tea-soft" />
                      <div className="min-w-0">
                        <p className={cn("font-bold break-words", d.soldOut && "text-muted line-through")}>{name}</p>
                        <Tags dish={{ ...d, soldOut: false }} />
                        <p className="mt-1 font-semibold text-clay sm:hidden">{formatLkr(d.priceLkr)}</p>
                      </div>
                      <Link
                        href={`/owner/menu/${d.id}`}
                        aria-label={t("edit", { name })}
                        className="grid size-11 place-items-center rounded-full border-[1.5px] border-line text-tea hover:bg-tea-soft sm:order-last"
                      >
                        <IconPencil size={20} aria-hidden />
                      </Link>
                      <p className="hidden font-semibold text-clay sm:block">{formatLkr(d.priceLkr)}</p>

                      {/* Sold-out switch: the most used action, so it gets its own big row on phones. */}
                      <div className="col-span-3 flex items-center justify-between gap-3 border-t border-dashed border-line pt-3 sm:col-span-1 sm:border-0 sm:pt-0">
                        <label className="flex items-center gap-3 font-semibold">
                          <Switch
                            size="lg"
                            checked={!d.soldOut}
                            onChange={(on) => toggle(d, on)}
                            label={t("availableLabel", { name })}
                          />
                          <span className={cn("min-w-[5.5rem]", d.soldOut && "text-clay")}>
                            {d.soldOut ? t("soldOut") : t("available")}
                          </span>
                        </label>
                        <span className="flex gap-1 sm:hidden">
                          <MoveButtons list={dishes} index={i} name={name} onMove={move} />
                        </span>
                      </div>
                      <span className="hidden gap-1 sm:flex sm:order-6">
                        <MoveButtons list={dishes} index={i} name={name} onMove={move} />
                      </span>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}

function MoveButtons({
  list,
  index,
  name,
  onMove,
}: {
  list: Dish[];
  index: number;
  name: string;
  onMove: (list: Dish[], index: number, by: -1 | 1) => void;
}) {
  const t = useTranslations("ownerMenu");
  const btn = "grid size-11 place-items-center rounded-full text-muted hover:bg-tea-soft hover:text-tea disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <>
      <button type="button" className={btn} disabled={index === 0} onClick={() => onMove(list, index, -1)} aria-label={t("moveUp", { name })}>
        <IconChevronUp size={20} aria-hidden />
      </button>
      <button
        type="button"
        className={btn}
        disabled={index === list.length - 1}
        onClick={() => onMove(list, index, 1)}
        aria-label={t("moveDown", { name })}
      >
        <IconChevronDown size={20} aria-hidden />
      </button>
    </>
  );
}
