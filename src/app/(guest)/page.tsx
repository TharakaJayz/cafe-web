import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  IconArrowRight,
  IconBrandWhatsapp,
  IconCalendarEvent,
  IconMapPin,
  IconNavigation,
  IconRoute,
  IconShoppingBag,
  IconStar,
  IconToolsKitchen2,
} from "@tabler/icons-react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { HillsScene, MapArt, Wave } from "@/components/ui/illustrations";
import { Gallery, type GalleryItem } from "@/components/guest/gallery";
import { HoursList } from "@/components/guest/hours-list";
import { TodaySection } from "@/components/guest/today-section";
import { Reveal } from "@/components/ui/reveal";
import { DishPhoto } from "@/components/guest/dish-card";
import { Story } from "@/components/guest/story";
import { getDishes, getEvents, getRestaurant, getSpecial } from "@/lib/data/repository";
import { sampleReviews } from "@/lib/data/sample";
import { formatPrice, localized, whatsappLink } from "@/lib/format";
import type { Locale } from "@/i18n/locales";

export const metadata: Metadata = {
  title: { absolute: "Spice Rock Café · Ella, Sri Lanka" },
  description:
    "Rooftop café in Ella with Sri Lankan rice and curry, Ella tea and sunset tables. See the menu, book a table or pre-order a hiker breakfast.",
};

const container = "mx-auto max-w-[1240px] px-4 md:px-8";

export default async function HomePage() {
  const [r, dishes, special, events, t, tc, locale] = await Promise.all([
    getRestaurant(),
    getDishes(),
    getSpecial(),
    getEvents(),
    getTranslations("home"),
    getTranslations("common"),
    getLocale(),
  ]);
  const loc = locale as Locale;
  const signature = dishes.filter((d) => d.signature).slice(0, 4);
  const pick = (id: string) => dishes.find((d) => d.id === id);
  const gallery: GalleryItem[] = [
    { kind: "hills", caption: t("photoRooftop") },
    ...["jackfruit", "hopper", "tea", "catch"].flatMap((id) => {
      const d = pick(id);
      return d ? [{ kind: "dish" as const, palette: d.palette, cup: d.kind === "cup", caption: localized(d.name, loc) }] : [];
    }),
    { kind: "hills", night: true, caption: t("photoNight") },
    { kind: "dish", palette: ["#E3ECE4", "#E3A72F", "#B04722"], caption: t("photoBox") },
  ];

  const quick = [
    { href: "/menu", icon: IconToolsKitchen2, label: t("quickMenu") },
    { href: "/book", icon: IconCalendarEvent, label: t("quickBook") },
    { href: "/preorder", icon: IconShoppingBag, label: t("quickPreorder") },
    { href: r.mapsUrl, icon: IconRoute, label: t("quickDirections"), external: true },
    { href: whatsappLink(r.whatsapp), icon: IconBrandWhatsapp, label: t("quickWhatsapp"), external: true },
  ];

  return (
    <>
      {/* Hero */}
      <section className="pt-4 pb-16 md:pt-10 md:pb-24">
        <div className={`${container} grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16`}>
          <div>
            <p className="mb-4 flex items-center gap-2 font-semibold text-tea">
              <IconMapPin size={18} aria-hidden />
              {t("where")}
            </p>
            <h1 className="text-[44px] tracking-tight sm:text-6xl lg:text-[72px]">
              {[t("titleLine1"), t("titleLine2"), t("titleLine3")].map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <span className="block animate-rise" style={{ animationDelay: `${i * 80}ms` }}>
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            <p className="mt-6 mb-8 max-w-[30em] animate-fade-up text-lg text-muted [animation-delay:.3s] md:text-[19px]">
              {t("lead")}
            </p>
            <div className="flex animate-fade-up flex-wrap gap-3 [animation-delay:.4s]">
              <ButtonLink href="/book">
                <IconCalendarEvent size={20} aria-hidden />
                {tc("bookTable")}
              </ButtonLink>
              <ButtonLink href="/menu" variant="outline">
                {tc("seeMenu")}
              </ButtonLink>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="aspect-[4/3] animate-clip-up sm:aspect-[5/6] overflow-hidden rounded-t-[300px] rounded-b-[28px] bg-tea-soft">
              <div className="size-full animate-ken-burns">
                <HillsScene />
              </div>
            </div>
            <div className="absolute bottom-6 left-3 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-lg lg:-left-7 lg:bottom-12">
              <span className="font-display text-3xl">{r.rating.value}</span>
              <span>
                <span className="block tracking-[2px] text-turmeric" aria-label={`${r.rating.value} out of 5 stars`}>
                  ★★★★★
                </span>
                <span className="text-sm text-muted">
                  {t("reviewsCount", { count: r.rating.count.toLocaleString("en-US") })}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick actions: swipeable row on phones, grid on desktop */}
      <Reveal className={container}>
        <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {quick.map(({ href, icon: Icon, label, external }) => (
            <li key={label} className="shrink-0 snap-start">
              <Link
                href={href}
                {...(external ? { target: "_blank", rel: "noopener" } : {})}
                className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-card p-3 pr-5 font-semibold transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(20,38,30,.1)] lg:p-4"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-tea-soft text-tea">
                  <Icon size={22} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>

      {/* Signature dishes */}
      <section className="py-20 md:py-28">
        <div className={container}>
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
            <div>
              <h2 className="text-4xl md:text-5xl">{t("signatureTitle")}</h2>
              <p className="mt-3 max-w-[34em] text-muted">{t("signatureText")}</p>
            </div>
            <ButtonLink href="/menu" variant="outline" className="hidden md:inline-flex">
              {t("fullMenu")} <IconArrowRight size={18} aria-hidden />
            </ButtonLink>
          </Reveal>
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4">
            {signature.map((d, i) => {
              const p = formatPrice(d.priceLkr, "LKR", r.rates);
              return (
                <li key={d.id} className="w-[78%] shrink-0 snap-start sm:w-[45%] md:w-auto">
                  <Reveal delay={i * 80} className="h-full">
                    <Link
                      href={`/menu#${d.id}`}
                      className="group block h-full overflow-hidden rounded-[20px] border border-line bg-card transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_32px_rgba(20,38,30,.12)]"
                    >
                      <DishPhoto
                        dish={d}
                        className="aspect-[4/3] overflow-hidden bg-tea-soft [&_svg]:transition-transform [&_svg]:duration-500 group-hover:[&_svg]:scale-105"
                      />
                      <div className="p-5">
                        <h3 className="mb-1.5 text-xl">{localized(d.name, loc)}</h3>
                        <p className="text-sm text-muted">{localized(d.description, loc)}</p>
                        <p className="mt-3 font-bold text-clay">{p.main}</p>
                      </div>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
          <ButtonLink href="/menu" variant="outline" className="mt-6 w-full md:hidden">
            {t("fullMenu")} <IconArrowRight size={18} aria-hidden />
          </ButtonLink>
        </div>
      </section>

      {/* Specials and events (night section) */}
      <Wave color="var(--color-night)" />
      <section id="specials" className="-mt-px bg-night py-16 text-cream md:py-24">
        <div className={container}>
          <Reveal className="mb-8 md:mb-10">
            <h2 className="text-4xl text-cream md:text-5xl">{t("todayTitle")}</h2>
            <p className="mt-3 text-night-muted">{t("todayText")}</p>
          </Reveal>
          <TodaySection special={special} events={events} />
        </div>
      </section>
      <Wave color="var(--color-cream)" className="block h-8 w-full bg-night md:h-14" />

      {/* Story */}
      <section className="py-16 md:py-20">
        <div className={container}>
          <Story text={t("story")} />
        </div>
      </section>

      {/* Hiker pre-order */}
      <section className="pb-20 md:pb-28">
        <Reveal className={container}>
          <div className="grid items-center gap-6 rounded-[28px] bg-turmeric p-7 md:grid-cols-[1fr_auto] md:gap-8 md:p-12">
            <div>
              <h2 className="text-3xl md:text-[40px]">{t("preTitle")}</h2>
              <p className="mt-2.5 max-w-[36em] md:text-[17px]">{t("preText")}</p>
            </div>
            <Link href="/preorder" className={buttonClass("dark", "md", "bg-ink hover:bg-night")}>
              {t("preButton")} <IconArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Reviews */}
      <section className="pb-20 md:pb-28">
        <Reveal className={`${container} mb-8 flex flex-wrap items-end justify-between gap-4`}>
          <div>
            <h2 className="text-4xl md:text-5xl">{t("reviewsTitle")}</h2>
            <p className="mt-3 max-w-[34em] text-muted">{t("reviewsText")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={r.googleReviewUrl} target="_blank" rel="noopener" className={buttonClass("outline")}>
              {t("readGoogle")}
            </a>
            <ButtonLink href="/rate">
              <IconStar size={18} aria-hidden />
              {t("rateMeal")}
            </ButtonLink>
          </div>
        </Reveal>
        <div className="group overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
          <ul className="flex w-max animate-marquee gap-5 group-hover:[animation-play-state:paused]">
            {[...sampleReviews, ...sampleReviews].map((rv, i) => (
              <li
                key={i}
                aria-hidden={i >= sampleReviews.length}
                className="w-[280px] rounded-[20px] border border-line bg-card p-6 sm:w-[360px]"
              >
                <p className="tracking-[2px] text-turmeric">★★★★★</p>
                <p className="mt-2.5 mb-3.5">{rv.text}</p>
                <p className="text-sm text-muted">{rv.by}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Gallery */}
      <section className="pb-20 md:pb-28">
        <div className={container}>
          <Reveal className="mb-8">
            <h2 className="text-4xl md:text-5xl">{t("galleryTitle")}</h2>
            <p className="mt-3 text-muted">{t("galleryText")}</p>
          </Reveal>
          <Reveal>
            <Gallery items={gallery} />
          </Reveal>
        </div>
      </section>

      {/* Find us */}
      <section id="visit" className="pb-16 md:pb-24">
        <div className={container}>
          <Reveal className="mb-8">
            <h2 className="text-4xl md:text-5xl">{t("findTitle")}</h2>
            <p className="mt-3 text-muted">{t("findText")}</p>
          </Reveal>
          <Reveal className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:gap-8">
            {/* TODO(maps): replace this drawing with a Google Maps embed (iframe, loading="lazy")
                once the restaurant's Place ID is known; keep the aspect ratio to avoid layout shift. */}
            <a
              href={r.mapsUrl}
              target="_blank"
              rel="noopener"
              aria-label={t("openMap")}
              className="relative block aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-sand md:aspect-auto md:min-h-[420px]"
            >
              <MapArt
                labels={{ station: t("mapStation"), street: t("mapStreet"), railway: t("mapRailway"), name: r.name }}
              />
              <span className="absolute bottom-3 left-3 rounded-lg bg-card px-2.5 py-1 text-sm text-muted">
                {t("mapNote")}
              </span>
            </a>
            <div className="rounded-3xl border border-line bg-card p-6 md:p-8">
              <h3 className="mb-3 text-2xl">{t("hours")}</h3>
              <HoursList restaurant={r} />
              <h3 className="mt-6 mb-2 text-2xl">{t("fromStation")}</h3>
              <ol className="list-decimal space-y-1 pl-5 text-[15px] text-muted">
                <li>{t("step1")}</li>
                <li>{t("step2")}</li>
                <li>{t("step3")}</li>
              </ol>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={r.mapsUrl} target="_blank" rel="noopener" className={buttonClass("main")}>
                  <IconNavigation size={18} aria-hidden />
                  {t("directions")}
                </a>
                <a href={whatsappLink(r.whatsapp)} target="_blank" rel="noopener" className={buttonClass("outline")}>
                  <IconBrandWhatsapp size={18} aria-hidden />
                  {t("askUs")}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
