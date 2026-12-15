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
  IconSunset2,
  IconToolsKitchen2,
} from "@tabler/icons-react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { HillsScene, DishArt, Wave } from "@/components/ui/illustrations";
import { Reveal } from "@/components/ui/reveal";
import { DishPhoto } from "@/components/guest/dish-card";
import { Story } from "@/components/guest/story";
import { getDishes, getEvents, getRestaurant, getSpecial } from "@/lib/data/repository";
import { sampleReviews } from "@/lib/data/sample";
import { formatLkr, formatPrice, localized, openState, to12h, whatsappLink } from "@/lib/format";
import type { Locale } from "@/i18n/locales";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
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
  const today = openState(r).today;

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
            <div className="absolute bottom-6 left-3 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-[0_12px_32px_rgba(20,38,30,.14)] lg:-left-7 lg:bottom-12">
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
      <Wave color="#14261E" />
      <section id="specials" className="-mt-px bg-night py-16 text-[#EDE6D6] md:py-24">
        <div className={container}>
          <Reveal className="mb-8 md:mb-10">
            <h2 className="text-4xl text-cream md:text-5xl">{t("todayTitle")}</h2>
            <p className="mt-3 text-[#B9C2B5]">{t("todayText")}</p>
          </Reveal>
          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            {special && (
              <Reveal className="rounded-t-[200px] rounded-b-[20px] border-2 border-[#2B4A3B] bg-[#0F1D17] px-6 pt-16 pb-10 text-center md:px-11 md:pt-18">
                <p className="font-hand text-4xl leading-none text-turmeric-2">{t("todaysSpecial")}</p>
                <h3 className="mt-3 mb-2 text-3xl text-cream">{localized(special.title, loc)}</h3>
                <p className="text-[#B9C2B5]">{localized(special.note, loc)}</p>
                <p className="mt-3 font-hand text-3xl text-turmeric-2">{formatLkr(special.priceLkr)}</p>
              </Reveal>
            )}
            <div className="grid gap-4">
              {events.map((e, i) => {
                const date = new Date(`${e.date}T00:00:00`);
                return (
                  <Reveal
                    key={e.id}
                    delay={i * 80}
                    className="grid grid-cols-[72px_1fr] items-center gap-4 rounded-[18px] bg-[#1B3328] p-4 sm:grid-cols-[96px_1fr_auto] sm:gap-5 sm:p-5"
                  >
                    <div className="rounded-xl bg-turmeric py-2 text-center leading-tight font-bold text-ink">
                      {date.toLocaleDateString("en-GB", { month: "short" })}
                      <span className="block font-display text-3xl font-medium">{date.getDate()}</span>
                    </div>
                    <div>
                      <h3 className="text-xl text-cream md:text-[22px]">{localized(e.title, loc)}</h3>
                      <p className="text-[15px] text-[#B9C2B5]">{localized(e.text, loc)}</p>
                    </div>
                    <ButtonLink href="/book" size="sm" className="col-span-2 sm:col-span-1">
                      {tc("book")}
                    </ButtonLink>
                  </Reveal>
                );
              })}
              <Reveal className="grid grid-cols-[72px_1fr] items-center gap-4 rounded-[18px] bg-[#1B3328] p-4 sm:grid-cols-[96px_1fr] sm:gap-5 sm:p-5">
                <div className="grid h-full place-items-center rounded-xl bg-tea-2 py-3 text-white">
                  <IconSunset2 size={34} aria-hidden />
                </div>
                <div>
                  <h3 className="text-xl text-cream md:text-[22px]">{t("sunsetTitle")}</h3>
                  <p className="text-[15px] text-[#B9C2B5]">{t("sunsetText")}</p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
      <Wave color="#F7F1E6" className="block h-8 w-full bg-night md:h-14" />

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
          </Reveal>
          <Reveal className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4 md:gap-4">
            <div className="col-span-2 row-span-2 overflow-hidden rounded-[18px]">
              <HillsScene />
            </div>
            {dishes.slice(3, 7).map((d) => (
              <div key={d.id} className="overflow-hidden rounded-[18px]">
                <DishArt palette={d.palette} kind={d.kind} />
              </div>
            ))}
            <div className="col-span-2 overflow-hidden rounded-[18px] md:col-span-1">
              <HillsScene night />
            </div>
            <div className="hidden overflow-hidden rounded-[18px] md:block">
              <DishArt palette={dishes[0].palette} />
            </div>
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
            <div className="relative min-h-[280px] overflow-hidden rounded-3xl border border-line bg-[#EFE6D3] md:min-h-[420px]">
              {/* Replaced by a Google Maps embed once the restaurant's place is set. */}
              <div className="absolute inset-0 grid place-items-center text-center text-muted">
                <span>
                  <IconMapPin size={44} className="mx-auto text-clay" aria-hidden />
                  Map of {r.address}
                </span>
              </div>
            </div>
            <div className="rounded-3xl border border-line bg-card p-6 md:p-8">
              <h3 className="mb-3 text-2xl">{t("hours")}</h3>
              <dl>
                {r.hours.map((h) => (
                  <div
                    key={h.day}
                    className={`flex justify-between border-b border-dashed border-line py-2 text-[15px] ${h.day === today ? "font-bold text-tea" : ""}`}
                  >
                    <dt>{days[h.day]}</dt>
                    <dd>
                      {to12h(h.opens)} – {to12h(h.closes)}
                    </dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-6 mb-2 text-2xl">{t("fromStation")}</h3>
              <ol className="list-decimal space-y-1 pl-5 text-[15px] text-muted">
                <li>Walk out of the station and turn left onto Main Street.</li>
                <li>Walk 400 m past the bus stand.</li>
                <li>Look for the green arch sign and take the stairs up.</li>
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
