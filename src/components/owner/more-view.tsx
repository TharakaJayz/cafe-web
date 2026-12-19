"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { IconChevronRight, IconExternalLink, IconLock, IconLogout } from "@tabler/icons-react";
import { useDemoStore } from "@/lib/data/use-store";
import { cn } from "@/lib/utils";
import { ownerNav } from "./nav";
import { LanguageSelect } from "./owner-shell";
import { useRole } from "./role-provider";
import { Card, PageHeader } from "./ui";

const rowClass = "flex min-h-14 w-full items-center gap-3.5 px-4 py-3 text-left font-semibold hover:bg-tea-soft/60";

/** Phone "More" screen: everything that doesn't fit in the bottom tabs. */
export function MoreView() {
  const t = useTranslations("owner");
  const { role, name, logout } = useRole();
  const s = useDemoStore();
  const unread = s?.feedback.filter((f) => !f.handled).length ?? 0;
  const items = ownerNav.filter((n) => !n.mobile);

  return (
    <>
      <PageHeader title={t("more")} text={t("moreText")} />
      <Card className="mb-4 p-0 md:p-0">
        <ul className="divide-y divide-line">
          {items.map(({ href, key, icon: Icon, ownerOnly }) => {
            const locked = ownerOnly && role !== "owner";
            return (
              <li key={href}>
                <Link href={href} className={cn(rowClass, locked && "text-muted")}>
                  <Icon size={22} aria-hidden className="shrink-0 text-tea" />
                  <span className="min-w-0 flex-1">{t(key)}</span>
                  {key === "feedback" && unread > 0 && (
                    <span className="rounded-full bg-clay px-2 text-xs font-bold text-white">
                      {unread}
                      <span className="sr-only"> {t("newItems")}</span>
                    </span>
                  )}
                  {locked ? (
                    <span className="flex items-center gap-1.5 text-sm font-normal">
                      <IconLock size={16} aria-hidden /> {t("ownerOnly")}
                    </span>
                  ) : (
                    <IconChevronRight size={20} aria-hidden className="text-muted" />
                  )}
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/" className={rowClass}>
              <IconExternalLink size={22} aria-hidden className="shrink-0 text-tea" />
              <span className="min-w-0 flex-1">{t("viewSite")}</span>
              <IconChevronRight size={20} aria-hidden className="text-muted" />
            </Link>
          </li>
        </ul>
      </Card>

      <Card className="mb-4">
        <p className="mb-2 font-semibold" aria-hidden>
          {t("language")}
        </p>
        <LanguageSelect dark={false} />
      </Card>

      <Card className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold">{t(role === "owner" ? "ownerName" : "staffName", { name })}</p>
          <p className="text-sm text-muted">{t(role === "owner" ? "fullAccess" : "dailyOnly")}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border-[1.5px] border-line px-4 font-semibold text-clay-ink hover:bg-clay-soft"
        >
          <IconLogout size={20} aria-hidden />
          {t("logout")}
        </button>
      </Card>
    </>
  );
}
