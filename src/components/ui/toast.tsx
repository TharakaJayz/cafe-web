"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

type ToastOptions = {
  /** Called when the person taps Undo. Adds an Undo button and keeps the toast a bit longer. */
  undo?: () => void | Promise<void>;
};
type ToastItem = { id: number; message: string; undo?: ToastOptions["undo"] };

const Context = createContext<((message: string, options?: ToastOptions) => void) | null>(null);

/** Shows one message at a time at the bottom, announced politely. Used instead of "Are you sure?" pop-ups. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("common");
  const [item, setItem] = useState<ToastItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const counter = useRef(0);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setItem(null);
  }, []);

  const toast = useCallback((message: string, options?: ToastOptions) => {
    clearTimeout(timer.current);
    counter.current += 1;
    setItem({ id: counter.current, message, undo: options?.undo });
    timer.current = setTimeout(() => setItem(null), options?.undo ? 7000 : 4000);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Context.Provider value={toast}>
      {children}
      {/* Sits above the phone bottom bars (guest bar ~72px, dashboard tabs ~56px). */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4 lg:bottom-8"
      >
        {item && (
          <div
            key={item.id}
            className="pointer-events-auto flex max-w-[min(92vw,460px)] animate-toast-in items-center gap-3 rounded-2xl bg-ink py-2.5 pr-2.5 pl-4 text-[15px] text-cream shadow-xl"
          >
            <span className="min-w-0 break-words">{item.message}</span>
            {item.undo && (
              <button
                type="button"
                onClick={async () => {
                  const undo = item.undo;
                  dismiss();
                  await undo?.();
                }}
                className="min-h-11 shrink-0 rounded-xl px-4 font-bold text-turmeric-2 hover:bg-white/10"
              >
                {t("undo")}
              </button>
            )}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}

export function useToast() {
  const toast = useContext(Context);
  if (!toast) throw new Error("useToast must be used inside ToastProvider");
  return toast;
}
