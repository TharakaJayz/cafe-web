"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Currency } from "./data/types";

export const currencies: Currency[] = ["LKR", "USD", "EUR"];
const KEY = "currency";
const listeners = new Set<() => void>();

function read(): Currency {
  try {
    const saved = localStorage.getItem(KEY) as Currency | null;
    return saved && currencies.includes(saved) ? saved : "LKR";
  } catch {
    return "LKR";
  }
}

/** The guest's currency, remembered on this phone and shared by the menu and pre-order pages. */
export function useCurrency(): [Currency, (c: Currency) => void] {
  const currency = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => "LKR" as Currency,
  );
  const set = useCallback((c: Currency) => {
    try {
      localStorage.setItem(KEY, c);
    } catch {}
    listeners.forEach((l) => l());
  }, []);
  return [currency, set];
}
