import { getTranslations } from "next-intl/server";
import { BottomBar, WhatsAppFloat } from "@/components/guest/bottom-bar";
import { SiteFooter } from "@/components/guest/site-footer";
import { SiteHeader } from "@/components/guest/site-header";
import { getRestaurant } from "@/lib/data/repository";
import { openState, to12h } from "@/lib/format";

export const revalidate = 60;

export default async function GuestLayout({ children }: { children: React.ReactNode }) {
  const [r, t, tm] = await Promise.all([getRestaurant(), getTranslations("common"), getTranslations("menu")]);
  const state = openState(r);
  const openLabel = state.open
    ? t("openNow", { time: to12h(state.closes) })
    : t("closedNow", { time: to12h(state.opens) });

  return (
    <>
      <SiteHeader
        name={r.name}
        open={state.open}
        openLabel={openLabel}
        openShort={state.open ? t("openShort") : t("closedShort")}
        labels={{
          menu: t("menu"),
          book: t("book"),
          specials: t("specials"),
          preorder: t("preorder"),
          visit: t("visit"),
          bookTable: t("bookTable"),
        }}
      />
      <main id="main">{children}</main>
      <SiteFooter
        r={r}
        labels={{ menu: t("menu"), bookTable: t("bookTable"), preorder: t("preorder"), rate: tm("rateButton") }}
      />
      <BottomBar whatsapp={r.whatsapp} labels={{ menu: t("menu"), book: t("book"), whatsapp: "WhatsApp" }} />
      <WhatsAppFloat whatsapp={r.whatsapp} label={t("whatsapp")} />
    </>
  );
}
