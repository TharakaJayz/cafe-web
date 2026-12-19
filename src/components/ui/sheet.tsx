"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

const focusable =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog: bottom sheet on phones (max 92dvh, drag handle), centred from `md`.
 * Traps focus, closes on Esc and backdrop tap, locks page scroll, and returns focus on close.
 */
export function Sheet({
  label,
  onClose,
  children,
  className,
  initialFocus,
  dark,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** Element to focus first; defaults to the first focusable element. */
  initialFocus?: React.RefObject<HTMLElement | null>;
  dark?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const target = initialFocus?.current ?? panel.current?.querySelector<HTMLElement>(focusable);
    target?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current();
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(focusable));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, [initialFocus]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end bg-night/60 md:items-center md:justify-center md:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          "relative max-h-[92dvh] w-full animate-sheet-up overflow-auto overscroll-contain rounded-t-[28px] md:rounded-[28px]",
          dark ? "bg-night text-cream" : "bg-cream",
          className,
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-2 left-1/2 z-10 h-1.5 w-12 -translate-x-1/2 rounded-full md:hidden",
            dark ? "bg-white/40" : "bg-ink/20",
          )}
        />
        {children}
      </div>
    </div>,
    document.body,
  );
}
