"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";
import { DishArt, HillsScene } from "@/components/ui/illustrations";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type GalleryItem =
  | { kind: "hills"; night?: boolean; caption: string }
  | { kind: "dish"; palette: [string, string, string]; cup?: boolean; caption: string };

function Art({ item }: { item: GalleryItem }) {
  return item.kind === "hills" ? <HillsScene night={item.night} /> : <DishArt palette={item.palette} kind={item.cup ? "cup" : "plate"} />;
}

// Mosaic on desktop: the first photo is big, the night scene wide.
const tile = ["col-span-2 row-span-2", "", "", "", "", "col-span-2 md:col-span-1", "hidden md:block"];

/** 2-column grid on phones, mosaic on desktop. Tapping a photo opens the swipeable viewer. */
export function Gallery({ items }: { items: GalleryItem[] }) {
  const t = useTranslations("gallery");
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4 md:gap-4">
        {items.map((item, i) => (
          <li key={i} className={cn("overflow-hidden rounded-[18px]", tile[i])}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={t("open", { caption: item.caption })}
              className="group block size-full overflow-hidden"
            >
              <span className="block size-full transition-transform duration-500 group-hover:scale-105">
                <Art item={item} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Viewer items={items} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Viewer({ items, start, onClose }: { items: GalleryItem[]; start: number; onClose: () => void }) {
  const t = useTranslations("gallery");
  const track = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(start);
  // Photo we are scrolling to by button/key; scroll events are ignored until it's reached.
  const target = useRef<number | null>(null);

  const goTo = useCallback((i: number, smooth = true) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(items.length - 1, i));
    target.current = next;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" });
    setIndex(next);
  }, [items.length]);

  useEffect(() => goTo(start, false), [goTo, start]);

  // Swiping updates the counter (passive scroll listener).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const at = el.scrollLeft / el.clientWidth;
      if (target.current !== null) {
        if (Math.abs(at - target.current) > 0.02) return;
        target.current = null;
      }
      setIndex(Math.round(at));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(index + 1);
      if (e.key === "ArrowLeft") goTo(index - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goTo, index]);

  const nav = "grid size-12 place-items-center rounded-full bg-white/12 text-cream hover:bg-white/20 disabled:opacity-30";
  return (
    <Sheet label={t("viewer")} onClose={onClose} initialFocus={closeRef} dark className="md:max-w-[960px]">
      <div className="flex items-center justify-between gap-3 px-4 pt-5 pb-3 md:px-6">
        <p aria-live="polite" className="text-sm font-semibold">
          {t("count", { current: index + 1, total: items.length })} · {items[index]?.caption}
        </p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={t("close")} className={nav}>
          <IconX size={22} aria-hidden />
        </button>
      </div>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        tabIndex={0}
        aria-label={t("swipe")}
      >
        {items.map((item, i) => (
          <figure key={i} className="w-full shrink-0 snap-center px-4 md:px-6" aria-hidden={i !== index}>
            <div className="aspect-[4/5] max-h-[62dvh] w-full overflow-hidden rounded-2xl sm:aspect-[4/3]">
              <Art item={item} />
            </div>
          </figure>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <button type="button" className={nav} onClick={() => goTo(index - 1)} disabled={index === 0} aria-label={t("previous")}>
          <IconChevronLeft size={24} aria-hidden />
        </button>
        <button
          type="button"
          className={nav}
          onClick={() => goTo(index + 1)}
          disabled={index === items.length - 1}
          aria-label={t("next")}
        >
          <IconChevronRight size={24} aria-hidden />
        </button>
      </div>
    </Sheet>
  );
}
