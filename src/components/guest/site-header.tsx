"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { IconMountain } from "@tabler/icons-react";
import { ButtonLink } from "@/components/ui/button";
import { OpenBadge } from "./open-badge";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { openState, to12h } from "@/lib/format";

type Props = {
  restaurant: Restaurant;
  labels: { menu: string; book: string; specials: string; preorder: string; visit: string; bookTable: string };
};

export function SiteHeader({ restaurant, labels }: Props) {
  const t = useTranslations("common");
  const r = useDemoStore()?.restaurant ?? restaurant;
  const name = r.name;
  const state = openState(r);
  const open = state.open;
  const openLabel = open
    ? t("openNow", { time: to12h(state.closes) })
    : state.closedToday
      ? t("closedToday")
      : t("closedNow", { time: to12h(state.opens) });
  const openShort = open ? t("openShort") : state.closedToday ? t("closedToday") : t("closedShort");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Transparent over the home hero, solid cream everywhere else or once scrolled.
  const solid = !isHome || scrolled;
  const links = [
    { href: "/menu", label: labels.menu },
    { href: "/book", label: labels.book },
    { href: "/#specials", label: labels.specials },
    { href: "/preorder", label: labels.preorder },
    { href: "/#visit", label: labels.visit },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow] duration-300",
        solid && "bg-cream/95 shadow-[0_1px_0_var(--color-line)] backdrop-blur",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-4 md:h-[76px] md:gap-7 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold text-tea md:text-[22px]">
          <span className="grid size-9 place-items-center rounded-t-full rounded-b-md bg-tea text-turmeric">
            <IconMountain size={20} aria-hidden />
          </span>
          {name}
        </Link>
        <nav aria-label="Main" className="hidden gap-6 font-medium lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-tea">
              {l.label}
            </Link>
          ))}
        </nav>
        <span className="flex-1" />
        <OpenBadge open={open} label={openShort} className="sm:hidden" />
        <OpenBadge open={open} label={openLabel} className="hidden sm:inline-flex" />
        {/* On phones the bottom bar carries Book, so the header stays light. */}
        <ButtonLink href="/book" className="hidden md:inline-flex">
          {labels.bookTable}
        </ButtonLink>
      </div>
    </header>
  );
}
