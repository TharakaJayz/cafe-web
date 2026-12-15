"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { IconDots, IconExternalLink, IconLock, IconMountain } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { ownerNav, type Role } from "./nav";

/** Left sidebar on desktop, bottom tabs (Today · Bookings · Orders · Menu · More) on phones. */
export function OwnerShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const t = useTranslations("owner");
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/owner" ? pathname === "/owner" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh bg-[#F3EEE4] lg:grid lg:grid-cols-[260px_1fr]">
      <nav
        aria-label="Dashboard"
        className="sticky top-0 hidden h-dvh flex-col gap-1 bg-night px-4 py-6 text-[#C9D3C9] lg:flex"
      >
        <Link href="/owner" className="mx-2 mb-6 flex items-center gap-2.5 font-display text-[22px] text-cream">
          <span className="grid size-9 place-items-center rounded-t-full rounded-b-md bg-turmeric text-night">
            <IconMountain size={20} aria-hidden />
          </span>
          Spice Rock
        </Link>
        {ownerNav.map(({ href, key, icon: Icon, ownerOnly }) => {
          const locked = ownerOnly && role !== "owner";
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-xl px-3.5 font-medium hover:bg-[#1E3A2E]",
                isActive(href) && "bg-turmeric font-bold text-ink hover:bg-turmeric",
                locked && "opacity-55",
              )}
            >
              <Icon size={20} aria-hidden />
              {t(key)}
              {locked && <IconLock size={16} className="ml-auto" aria-label="Owner only" />}
            </Link>
          );
        })}
        <Link href="/" className="mt-3 flex min-h-12 items-center gap-3 rounded-xl px-3.5 hover:bg-[#1E3A2E]">
          <IconExternalLink size={20} aria-hidden />
          {t("viewSite")}
        </Link>
      </nav>

      <main className="px-4 pt-6 pb-28 md:px-8 lg:px-11 lg:pt-9 lg:pb-16">{children}</main>

      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#2B4A3B] bg-night pb-[env(safe-area-inset-bottom)] text-[#C9D3C9] lg:hidden"
      >
        {ownerNav
          .filter((n) => n.mobile)
          .map(({ href, key, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
                isActive(href) && "text-turmeric-2",
              )}
            >
              <Icon size={22} aria-hidden />
              {t(key)}
            </Link>
          ))}
        <Link
          href="/owner/more"
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
            pathname === "/owner/more" && "text-turmeric-2",
          )}
        >
          <IconDots size={22} aria-hidden />
          More
        </Link>
      </nav>
    </div>
  );
}
