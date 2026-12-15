import Link from "next/link";
import { IconMountain } from "@tabler/icons-react";
import { Wave } from "@/components/ui/illustrations";
import type { Restaurant } from "@/lib/data/types";
import { to12h, whatsappLink } from "@/lib/format";

export function SiteFooter({
  r,
  labels,
}: {
  r: Restaurant;
  labels: { menu: string; bookTable: string; preorder: string; rate: string };
}) {
  return (
    <>
      <Wave color="#1E4D3A" />
      <footer className="bg-tea pt-12 pb-28 text-[#DCE8DF] md:pt-16 md:pb-10">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-4 sm:grid-cols-2 md:px-8 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <p className="flex items-center gap-2.5 font-display text-xl font-semibold text-white">
              <span className="grid size-9 place-items-center rounded-t-full rounded-b-md bg-turmeric text-tea">
                <IconMountain size={20} aria-hidden />
              </span>
              {r.name}
            </p>
            <p className="mt-3 max-w-sm">
              Rooftop café on Main Street, Ella. Sri Lankan home cooking, Ella tea and the best view of the hills.
            </p>
          </div>
          <div>
            <h2 className="mb-3 text-lg text-white">Visit</h2>
            <ul className="space-y-2">
              <li>
                <Link href="/menu" className="hover:text-turmeric-2">
                  {labels.menu}
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-turmeric-2">
                  {labels.bookTable}
                </Link>
              </li>
              <li>
                <Link href="/preorder" className="hover:text-turmeric-2">
                  {labels.preorder}
                </Link>
              </li>
              <li>
                <Link href="/rate" className="hover:text-turmeric-2">
                  {labels.rate}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-lg text-white">Contact</h2>
            <ul className="space-y-2">
              <li>
                <a href={whatsappLink(r.whatsapp)} className="hover:text-turmeric-2">
                  WhatsApp {r.whatsapp}
                </a>
              </li>
              <li>{r.address}</li>
              {r.instagram && (
                <li>
                  <a href={`https://instagram.com/${r.instagram}`} className="hover:text-turmeric-2">
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-lg text-white">Hours</h2>
            <p>
              Mon–Thu {to12h(r.hours[0].opens)} – {to12h(r.hours[0].closes)}
            </p>
            <p>
              Fri–Sat {to12h(r.hours[4].opens)} – {to12h(r.hours[4].closes)}
            </p>
            <p>
              Sun {to12h(r.hours[6].opens)} – {to12h(r.hours[6].closes)}
            </p>
          </div>
          <div className="flex flex-wrap justify-between gap-3 border-t border-[#2F6A52] pt-5 text-sm sm:col-span-2 lg:col-span-4">
            <span>© {r.name} · demo restaurant, sample content</span>
            <Link href="/owner/login" className="hover:text-turmeric-2">
              Owner login
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
