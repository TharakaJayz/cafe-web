"use client";

import { useState, type ReactNode } from "react";
import { IconChevronUp } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

/**
 * Form summary: a sticky card in the right column from `lg`, and on phones a panel fixed
 * to the bottom of the screen with the key line and the main button; tap the line to see details.
 */
export function SummaryPanel({
  title,
  keyLine,
  details,
  action,
  footer,
  detailsLabel,
}: {
  title: string;
  keyLine: ReactNode;
  details: ReactNode;
  action: ReactNode;
  footer?: ReactNode;
  detailsLabel: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside
        aria-label={title}
        className="hidden self-start rounded-[22px] border border-line bg-card p-6 lg:sticky lg:top-[100px] lg:block"
      >
        <h2 className="mb-2 text-2xl">{title}</h2>
        {details}
        <div className="mt-5">{action}</div>
        {footer}
      </aside>

      <div
        aria-label={title}
        role="region"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/97 px-4 pt-2 pb-[max(.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(20,38,30,.08)] backdrop-blur lg:hidden"
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-11 w-full items-center gap-2 text-left"
        >
          <span className="min-w-0 flex-1 truncate font-semibold">{keyLine}</span>
          <span className="sr-only">{detailsLabel}</span>
          <IconChevronUp size={20} aria-hidden className={cn("text-tea transition-transform", open && "rotate-180")} />
        </button>
        {open && <div className="max-h-[45dvh] overflow-y-auto pb-2">{details}</div>}
        {action}
      </div>
    </>
  );
}

export function SummaryLine({ label, children, strong }: { label: ReactNode; children: ReactNode; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4 border-b border-dashed border-line py-2.5 text-[15px]", strong && "border-0 text-lg")}>
      <span className={strong ? "font-bold" : "text-muted"}>{label}</span>
      <b className="text-right">{children}</b>
    </div>
  );
}
