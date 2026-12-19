import { getTranslations } from "next-intl/server";
import { BottomBar, WhatsAppFloat } from "@/components/guest/bottom-bar";
import { SiteFooter } from "@/components/guest/site-footer";
import { SiteHeader } from "@/components/guest/site-header";
import { getRestaurant } from "@/lib/data/repository";

export const revalidate = 60;

export default async function GuestLayout({ children }: { children: React.ReactNode }) {
  const [r, t, tm] = await Promise.all([getRestaurant(), getTranslations("common"), getTranslations("menu")]);

  return (
    <>
      <SiteHeader
        restaurant={r}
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
