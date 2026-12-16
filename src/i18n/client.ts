"use client";

import { localeCookie, type Locale } from "./locales";

/** Saves the language choice; call router.refresh() afterwards to re-render in it. */
export function setLocaleCookie(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
}
