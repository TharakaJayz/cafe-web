"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconDots, IconExternalLink, IconLock, IconLogout, IconMountain } from "@tabler/icons-react";
import { setLocaleCookie } from "@/i18n/client";
import { localeNames, ownerLocales, type Locale } from "@/i18n/locales";
import { useDemoStore } from "@/lib/data/use-store";
import { todayIso } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { ownerNav } from "./nav";
import { useRole } from "./role-provider";

/** Left sidebar on desktop, bottom tabs (Today · Bookings · Orders · Menu · More) on phones. */
export function OwnerShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("owner");
  const pathname = usePathname();
  const { role, name, logout } = useRole();
  const s = useDemoStore();
  const isActive = (href: string) => (href === "/owner" ? pathname === "/owner" : pathname.startsWith(href));

  const today = todayIso();
  const badges: Record<string, number> = {
    bookings: s?.bookings.filter((b) => b.status === "new" && b.date >= today).length ?? 0,
    orders: s?.preorders.filter((o) => o.status === "new").length ?? 0,
    feedback: s?.feedback.filter((f) => !f.handled).length ?? 0,
  };

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      <nav
        aria-label={t("dashboard")}
        className="sticky top-0 hidden h-dvh flex-col gap-1 overflow-y-auto bg-night px-4 py-6 text-night-text lg:flex"
      >
        <Link href="/owner" className="mx-2 mb-6 flex items-center gap-2.5 font-display text-[22px] text-cream">
          <span className="grid size-9 place-items-center rounded-t-full rounded-b-md bg-turmeric text-night">
            <IconMountain size={20} aria-hidden />
          </span>
          Spice Rock
        </Link>
        {ownerNav.map(({ href, key, icon: Icon, ownerOnly }) => {
          const locked = ownerOnly && role !== "owner";
          const count = badges[key] ?? 0;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-xl px-3.5 font-medium hover:bg-night-3",
                isActive(href) && "bg-turmeric font-bold text-ink hover:bg-turmeric",
                locked && "opacity-60",
              )}
            >
              <Icon size={20} aria-hidden />
              {t(key)}
              {count > 0 && !locked && (
                <span className="ml-auto rounded-full bg-clay px-2 text-xs font-bold text-white">
                  {count}
                  <span className="sr-only"> {t("newItems")}</span>
                </span>
              )}
              {locked && <IconLock size={16} className="ml-auto" aria-label={t("ownerOnly")} />}
            </Link>
          );
        })}
        <Link href="/" className="mt-3 flex min-h-12 items-center gap-3 rounded-xl px-3.5 hover:bg-night-3">
          <IconExternalLink size={20} aria-hidden />
          {t("viewSite")}
        </Link>
        <div className="mt-auto border-t border-night-line px-2 pt-4 text-sm">
          <p className="font-bold text-white">{t(role === "owner" ? "ownerName" : "staffName", { name })}</p>
          <p>{t(role === "owner" ? "fullAccess" : "dailyOnly")}</p>
          <LanguageSelect className="mt-3" />
          <button
            type="button"
            onClick={logout}
            className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-xl px-1.5 hover:bg-night-3"
          >
            <IconLogout size={20} aria-hidden />
            {t("logout")}
          </button>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-[1240px] px-4 pt-6 pb-28 md:px-8 lg:px-11 lg:pt-9 lg:pb-16">
        {children}
      </main>

      <nav
        aria-label={t("dashboard")}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-night-line bg-night pb-[env(safe-area-inset-bottom)] text-night-text lg:hidden"
      >
        {ownerNav
          .filter((n) => n.mobile)
          .map(({ href, key, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[11px] leading-tight font-semibold",
                isActive(href) && "text-turmeric-2",
              )}
            >
              <Icon size={22} aria-hidden />
              <span className="line-clamp-1">{t(`${key}Short`)}</span>
              {(badges[key] ?? 0) > 0 && (
                <span className="absolute top-1.5 left-1/2 ml-2 min-w-5 rounded-full bg-clay px-1 text-[11px] font-bold text-white">
                  {badges[key]}
                  <span className="sr-only"> {t("newItems")}</span>
                </span>
              )}
            </Link>
          ))}
        <Link
          href="/owner/more"
          aria-current={pathname === "/owner/more" ? "page" : undefined}
          className={cn(
            "relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
            pathname === "/owner/more" && "text-turmeric-2",
          )}
        >
          <IconDots size={22} aria-hidden />
          {t("more")}
          {badges.feedback > 0 && <span className="absolute top-2 left-1/2 ml-2 size-2.5 rounded-full bg-clay" aria-hidden />}
        </Link>
      </nav>
    </div>
  );
}

/** EN / සිංහල / தமிழ் for the dashboard; saved in the same language cookie as the website. */
export function LanguageSelect({ className, dark = true }: { className?: string; dark?: boolean }) {
  const t = useTranslations("owner");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <label className={cn("block", className)}>
      <span className="sr-only">{t("language")}</span>
      <select
        value={(ownerLocales as readonly string[]).includes(locale) ? locale : "en"}
        disabled={pending}
        onChange={(e) => {
          setLocaleCookie(e.target.value as Locale);
          startTransition(() => router.refresh());
        }}
        className={cn(
          "h-11 w-full rounded-xl border px-2 text-base",
          dark ? "border-night-line bg-night-2 text-cream" : "border-line bg-white text-ink",
        )}
      >
        {ownerLocales.map((l) => (
          <option key={l} value={l}>
            {localeNames[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
