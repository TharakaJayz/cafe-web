"use client";

import { useTranslations } from "next-intl";
import { IconBrandWhatsapp, IconCheck, IconStarFilled } from "@tabler/icons-react";
import { Button, buttonClass } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { markFeedbackHandled } from "@/lib/data/repository";
import { sampleGoogleSentThisWeek } from "@/lib/data/sample";
import type { Feedback } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { timeAgo } from "@/lib/dates";
import { whatsappLink } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Card, EmptyState, PageHeader, Pill } from "./ui";

const WEEK = 7 * 24 * 60 * 60 * 1000;

export function FeedbackView() {
  const s = useDemoStore();
  if (!s) return <div aria-busy className="h-[60dvh]" />;
  return <Loaded />;
}

function Loaded() {
  const t = useTranslations("feedback");
  const toast = useToast();
  const s = useDemoStore()!;
  const now = Date.now();

  // Waiting first (newest on top), handled ones dimmed at the end.
  const items = [...s.feedback].sort(
    (a, b) => Number(a.handled) - Number(b.handled) || b.createdAt - a.createdAt,
  );
  const waiting = items.filter((f) => !f.handled).length;
  const privateThisWeek = s.feedback.filter((f) => now - f.createdAt < WEEK).length;
  // TODO(firebase): the Google count needs a small weekly tally written by the rate page.
  const google = sampleGoogleSentThisWeek;

  const ago = (ms: number) => {
    const { key, values } = timeAgo(ms, now);
    return t(`ago.${key}`, values);
  };

  const handle = async (f: Feedback) => {
    await markFeedbackHandled(f.id, true);
    toast(t("toastHandled"), { undo: () => markFeedbackHandled(f.id, false) });
  };

  const counters = [
    { value: google + privateThisWeek, label: t("ratings") },
    { value: google, label: t("google"), tone: "text-tea" },
    { value: waiting, label: t("waiting"), hot: waiting > 0 },
  ];

  return (
    <>
      <PageHeader title={t("title")} text={t("text")} />

      <ul className="mb-6 grid grid-cols-3 gap-2 md:mb-8 md:gap-4" aria-label={t("summary")}>
        {counters.map((c) => (
          <li
            key={c.label}
            className={cn(
              "rounded-[20px] border bg-white p-3 md:p-5",
              c.hot ? "border-clay/40 bg-clay-soft" : "border-line",
            )}
          >
            <b className={cn("block font-display text-[28px] leading-none md:text-4xl", c.tone, c.hot && "text-clay-ink")}>
              {c.value}
            </b>
            <span className="mt-1.5 block text-xs leading-snug text-muted md:text-sm">{c.label}</span>
          </li>
        ))}
      </ul>

      {items.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      ) : (
        <ul className="grid gap-3">
          {items.map((f) => (
            <li key={f.id}>
              <Card
                className={cn(
                  "flex flex-col gap-4 md:flex-row md:items-start md:justify-between",
                  f.handled && "opacity-60",
                )}
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <span role="img" aria-label={t("stars", { count: f.stars })} className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <IconStarFilled
                          key={n}
                          size={18}
                          aria-hidden
                          className={n <= f.stars ? "text-turmeric" : "text-star-off"}
                        />
                      ))}
                    </span>
                    <span>· {ago(f.createdAt)}</span>
                  </p>
                  <p className="my-2 text-[17px] break-words">&ldquo;{f.text}&rdquo;</p>
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    {f.phone ? (
                      <>
                        <IconBrandWhatsapp size={16} aria-hidden /> {f.phone}
                      </>
                    ) : (
                      t("noNumber")
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">
                  {f.phone && (
                    <a
                      href={whatsappLink(f.phone, t("replyMessage", { stars: f.stars }))}
                      target="_blank"
                      rel="noopener"
                      className={buttonClass("outline", "sm", "min-h-11 max-md:flex-1")}
                    >
                      <IconBrandWhatsapp size={18} aria-hidden />
                      {t("reply")}
                    </a>
                  )}
                  {f.handled ? (
                    <Pill tone="grey" className="inline-flex items-center gap-1">
                      <IconCheck size={14} aria-hidden /> {t("handled")}
                    </Pill>
                  ) : (
                    <Button variant="dark" size="sm" className="min-h-11 max-md:flex-1" onClick={() => handle(f)}>
                      {t("markHandled")}
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
