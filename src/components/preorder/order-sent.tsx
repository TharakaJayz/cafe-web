"use client";

import { useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconBrandWhatsapp, IconShoppingBagCheck } from "@tabler/icons-react";
import { ButtonLink } from "@/components/ui/button";
import type { PreOrder, Restaurant } from "@/lib/data/types";
import { longDate } from "@/lib/dates";
import { formatLkr, whatsappLink } from "@/lib/format";
import { changeOrderMessage, preOrderMessage } from "@/lib/preorder";
import { LAST_ORDER_KEY } from "./preorder-form";

const read = () => {
  try {
    return sessionStorage.getItem(LAST_ORDER_KEY);
  } catch {
    return null;
  }
};

/** G7. The order comes from this tab's session, so it works in demo and Firebase mode. */
export function OrderSent({ restaurant: r, orderRef }: { restaurant: Restaurant; orderRef?: string }) {
  const t = useTranslations("preorderSent");
  const tp = useTranslations("preorder");
  const locale = useLocale();
  const raw = useSyncExternalStore(
    () => () => {},
    read,
    () => null,
  );
  const parsed = raw ? (JSON.parse(raw) as PreOrder) : null;
  const o = parsed && (!orderRef || parsed.ref === orderRef) ? parsed : null;

  return (
    <div className="mx-auto max-w-[640px] px-4 pt-10 pb-28 text-center md:pt-16">
      <div className="mx-auto mb-6 grid size-24 animate-pop place-items-center rounded-full bg-tea-soft text-tea">
        <IconShoppingBagCheck size={50} aria-hidden />
      </div>
      <h1 className="mb-3 text-[40px] md:text-5xl">{o ? t("title") : t("missingTitle")}</h1>
      <p className="text-lg text-muted">{o ? t("text") : t("missingText")}</p>

      {o && (
        <dl className="my-7 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2.5 rounded-[20px] border border-line bg-card p-5 text-left md:p-6">
          <dt className="text-muted">{t("number")}</dt>
          <dd className="font-bold">{o.ref}</dd>
          <dt className="text-muted">{t("food")}</dt>
          <dd className="font-semibold">
            {o.items.map((i) => (
              <span key={i.id} className="block">
                {i.qty} × {i.name}
              </span>
            ))}
          </dd>
          <dt className="text-muted">{t("when")}</dt>
          <dd className="font-semibold">
            {longDate(o.date, locale)}, {o.time}
          </dd>
          <dt className="text-muted">{t("how")}</dt>
          <dd className="font-semibold break-words">
            {o.how === "pickup" ? tp("pickupAtCafe") : tp("delivery", { place: o.guesthouse })}
          </dd>
          <dt className="text-muted">{t("total")}</dt>
          <dd className="font-semibold">
            {formatLkr(o.totalLkr)} · {t("payLater")}
          </dd>
        </dl>
      )}

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
        <ButtonLink href="/">{t("home")}</ButtonLink>
        {o ? (
          <>
            <a
              href={whatsappLink(r.whatsapp, changeOrderMessage(o))}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-tea px-6 font-semibold text-tea hover:bg-tea-soft"
            >
              <IconBrandWhatsapp size={20} aria-hidden />
              {t("change")}
            </a>
            <a
              href={whatsappLink(r.whatsapp, preOrderMessage(o, r.name))}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold text-tea hover:bg-tea-soft"
            >
              {t("openWhatsapp")}
            </a>
          </>
        ) : (
          <a
            href={whatsappLink(r.whatsapp)}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-tea px-6 font-semibold text-tea"
          >
            <IconBrandWhatsapp size={20} aria-hidden />
            {t("change")}
          </a>
        )}
      </div>
    </div>
  );
}
