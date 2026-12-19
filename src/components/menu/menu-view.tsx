"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { IconArrowLeft, IconFlameOff, IconLeaf, IconSearch, IconStar } from "@tabler/icons-react";
import { Chip } from "@/components/ui/chip";
import { ButtonLink } from "@/components/ui/button";
import { DishPhoto } from "@/components/guest/dish-card";
import { guestLocales, localeCookie, localeNames, type Locale } from "@/i18n/locales";
import { categoryIds, type Dish, type Restaurant, type Special } from "@/lib/data/types";
import { currencies, useCurrency } from "@/lib/use-currency";
import { formatPrice, localized } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDemoStore } from "@/lib/data/use-store";
import { todayIso } from "@/lib/dates";
import { DishSheet } from "./dish-sheet";

type Filter = "veg" | "vegan" | "mild";

export function MenuView({
  dishes: serverDishes,
  special: serverSpecial,
  rates: serverRates,
  locale,
}: {
  dishes: Dish[];
  special: Special | null;
  rates: Restaurant["rates"];
  locale: Locale;
}) {
  const t = useTranslations("menu");
  const tc = useTranslations("categories");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [currency, pickCurrency] = useCurrency();
  const [filters, setFilters] = useState<Set<Filter>>(new Set());
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  // Live data (sold-out switches, prices, today's special) once the store is available.
  const live = useDemoStore();
  const dishes = live?.dishes ?? serverDishes;
  const rates = live?.restaurant.rates ?? serverRates;
  const special = live ? (live.special && live.special.showUntil >= todayIso() ? live.special : null) : serverSpecial;

  // Signature dish links from the home page open the dish directly.
  // /menu#<dishId> opens that dish, on load and when the hash changes.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id && dishes.some((d) => d.id === id)) setOpenId(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [dishes]);
  const closeDish = () => {
    setOpenId(null);
    if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  const pickLocale = (l: Locale) => {
    document.cookie = `${localeCookie}=${l}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  };
  const toggle = (f: Filter) =>
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return dishes.filter(
      (d) =>
        (!filters.has("veg") || d.tags.length > 0) &&
        (!filters.has("vegan") || d.tags.includes("vegan")) &&
        (!filters.has("mild") || d.spice < 2) &&
        (!term || `${localized(d.name, locale)} ${localized(d.description, locale)}`.toLowerCase().includes(term)),
    );
  }, [dishes, filters, q, locale]);

  const groups = categoryIds
    .map((c) => ({
      id: c,
      items: visible
        .filter((d) => d.category === c)
        .sort((a, b) => Number(a.soldOut) - Number(b.soldOut) || a.order - b.order),
    }))
    .filter((g) => g.items.length);

  const open = dishes.find((d) => d.id === openId) ?? null;
  const price = (lkr: number) => formatPrice(lkr, currency, rates);

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-28 md:px-8 md:pt-8 md:pb-24">
      <Link href="/" className="mb-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-tea">
        <IconArrowLeft size={18} aria-hidden />
        {tCommon("home")}
      </Link>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-5xl md:text-[56px]">{t("title")}</h1>
          <p className="mt-2 text-[15px] text-muted">
            {t("intro")} <span className="text-xs">(sample prices)</span>
          </p>
        </div>
        <div className="grid gap-2 lg:justify-items-end">
          <div
            role="group"
            aria-label={t("language")}
            className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0"
          >
            {guestLocales.map((l) => (
              <Chip key={l} active={locale === l} disabled={pending} onClick={() => pickLocale(l)} lang={l}>
                {localeNames[l]}
              </Chip>
            ))}
          </div>
          <div role="group" aria-label={t("currency")} className="flex gap-1.5">
            {currencies.map((c) => (
              <Chip key={c} active={currency === c} onClick={() => pickCurrency(c)}>
                {c}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {/* Search and filters scroll away; only the category row stays pinned, so phones keep room for dishes. */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="flex h-12 flex-1 items-center gap-2 rounded-full border border-line bg-card px-4">
          <IconSearch size={18} className="text-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
            className="flex-1 bg-transparent text-base outline-none"
          />
        </label>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          <Chip active={filters.has("veg")} onClick={() => toggle("veg")}>
            <IconLeaf size={16} aria-hidden />
            {t("veg")}
          </Chip>
          <Chip active={filters.has("vegan")} onClick={() => toggle("vegan")}>
            <IconLeaf size={16} aria-hidden />
            {t("vegan")}
          </Chip>
          <Chip active={filters.has("mild")} onClick={() => toggle("mild")}>
            <IconFlameOff size={16} aria-hidden />
            {t("mild")}
          </Chip>
        </div>
      </div>
      <div className="sticky top-16 z-20 -mx-4 mt-3 border-b border-line bg-cream/95 px-4 py-2.5 backdrop-blur md:top-[76px] md:mx-0 md:px-0">
        <nav aria-label="Categories" className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {groups.map((g) => (
            <a
              key={g.id}
              href={`#cat-${g.id}`}
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-line bg-card px-4 text-sm font-medium hover:border-tea"
            >
              {tc(g.id)}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div key={`${locale}-${currency}`} className="animate-fade-up [animation-duration:.25s]">
          {groups.length === 0 && (
            <div className="rounded-[20px] border border-line bg-card p-6">
              <h2 className="text-2xl">{t("noMatch")}</h2>
              <p className="text-muted">{t("noMatchText")}</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(new Set());
                  setQ("");
                }}
                className="mt-3 min-h-11 font-semibold text-tea underline"
              >
                {t("clear")}
              </button>
            </div>
          )}
          {groups.map((g) => (
            <section key={g.id} id={`cat-${g.id}`} className="mb-10 scroll-mt-[140px] md:scroll-mt-[150px]">
              <h2 className="mb-3.5 text-3xl">{tc(g.id)}</h2>
              <ul className="grid gap-3">
                {g.items.map((d) => {
                  const p = price(d.priceLkr);
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(d.id)}
                        className={cn(
                          "grid w-full grid-cols-[88px_1fr] items-center gap-3 rounded-[18px] border border-line bg-card p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(20,38,30,.08)] sm:grid-cols-[120px_1fr_auto] sm:gap-5",
                        )}
                      >
                        <DishPhoto
                          dish={d}
                          className={cn("aspect-[4/3] overflow-hidden rounded-xl bg-tea-soft", d.soldOut && "opacity-50 grayscale")}
                        />
                        <div>
                          <h3 className={cn("text-lg sm:text-xl", d.soldOut && "text-muted line-through")}>
                            {localized(d.name, locale)}
                          </h3>
                          <p className="line-clamp-2 text-sm text-muted">{localized(d.description, locale)}</p>
                          <Tags dish={d} />
                          <p className={cn("mt-1 font-bold sm:hidden", d.soldOut ? "text-muted" : "text-clay")}>
                            {p.main} {p.sub && <span className="text-xs font-medium text-muted">{p.sub}</span>}
                          </p>
                        </div>
                        <p className={cn("hidden text-right font-bold sm:block", d.soldOut ? "text-muted" : "text-clay")}>
                          {p.main}
                          {p.sub && <span className="block text-xs font-medium text-muted">{p.sub}</span>}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <aside className="grid content-start gap-4 lg:sticky lg:top-[150px] lg:self-start">
          {special && (
            <div className="rounded-[20px] bg-night p-6 text-[#C9D3C9]">
              <p className="font-hand text-3xl text-turmeric-2">Today&apos;s special</p>
              <h2 className="text-2xl text-white">{localized(special.title, locale)}</h2>
              <p className="text-sm">{localized(special.note, locale)}</p>
              <p className="mt-2 font-bold text-turmeric-2">{price(special.priceLkr).main}</p>
            </div>
          )}
          <div className="rounded-[20px] border border-line bg-card p-6">
            <h2 className="mb-1 text-2xl">{t("ordering")}</h2>
            <p className="text-[15px] text-muted">{t("orderingText")}</p>
          </div>
          <div className="rounded-[20px] bg-tea-soft p-6">
            <h2 className="mb-1 text-2xl">{t("rate")}</h2>
            <p className="mb-4 text-[15px]">{t("rateText")}</p>
            <ButtonLink href="/rate">
              <IconStar size={18} aria-hidden />
              {t("rateButton")}
            </ButtonLink>
          </div>
        </aside>
      </div>

      {open && <DishSheet dish={open} locale={locale} price={price(open.priceLkr)} onClose={closeDish} />}
    </div>
  );
}

export function Tags({ dish }: { dish: Dish }) {
  const t = useTranslations("menu");
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {dish.tags.map((tag) => (
        <span key={tag} className="rounded-full bg-tea-soft px-2 py-0.5 text-xs font-semibold text-tea">
          {t(tag)}
        </span>
      ))}
      {dish.spice >= 2 && (
        <span className="rounded-full bg-clay-soft px-2 py-0.5 text-xs font-semibold text-clay-ink">
          {t("spicy")} {"●".repeat(dish.spice)}
        </span>
      )}
      {dish.soldOut && (
        <span className="rounded-full bg-sand px-2 py-0.5 text-xs font-semibold text-sand-ink">{t("soldOut")}</span>
      )}
    </div>
  );
}
