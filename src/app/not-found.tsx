import { getTranslations } from "next-intl/server";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { HillsScene } from "@/components/ui/illustrations";
import { getRestaurant } from "@/lib/data/repository";
import { whatsappLink } from "@/lib/format";

export default async function NotFound() {
  const [t, r] = await Promise.all([getTranslations("notFound"), getRestaurant()]);
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center md:py-24">
      <div className="mx-auto mb-7 aspect-[5/6] w-44 overflow-hidden rounded-t-full rounded-b-2xl">
        <HillsScene night />
      </div>
      <h1 className="mb-3 text-4xl md:text-5xl">{t("title")}</h1>
      <p className="text-lg text-muted">{t("text")}</p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
        <ButtonLink href="/menu">{t("menu")}</ButtonLink>
        <ButtonLink href="/" variant="outline">
          {t("home")}
        </ButtonLink>
        <a href={whatsappLink(r.whatsapp)} target="_blank" rel="noopener" className={buttonClass("ghost")}>
          <IconBrandWhatsapp size={18} aria-hidden />
          {t("whatsapp")}
        </a>
      </div>
    </main>
  );
}
