"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

/**
 * Warns before leaving a form with unsaved changes. Closing or reloading the tab uses the
 * browser's own prompt; tapping any in-app link shows an inline "Leave without saving?" bar
 * (no pop-up) via `pending`, with `stay()` and `leave()`.
 */
export function useUnsavedGuard(dirty: boolean) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      setPending(link.pathname + link.search);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const stay = useCallback(() => setPending(null), []);
  const leave = useCallback(() => {
    const to = pending;
    setPending(null);
    if (to) router.push(to);
  }, [pending, router]);
  /** For buttons such as Cancel: leaves straight away when clean, asks when dirty. */
  const guardedNavigate = useCallback(
    (to: string) => {
      if (dirty) setPending(to);
      else router.push(to);
    },
    [dirty, router],
  );

  return { pending, stay, leave, guardedNavigate };
}
