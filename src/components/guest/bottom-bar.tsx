"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBrandWhatsapp, IconCalendarEvent, IconToolsKitchen2 } from "@tabler/icons-react";
import { whatsappLink } from "@/lib/format";

/** Phone-only action bar: the three things guests do most. */
export function BottomBar({
  whatsapp,
  labels,
}: {
  whatsapp: string;
  labels: { menu: string; book: string; whatsapp: string };
}) {
  // Form pages show their own bottom panel with the Send button instead.
  const pathname = usePathname();
  if (pathname === "/book" || pathname === "/preorder") return null;
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-2 border-t border-line bg-cream/95 px-3 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <Link
        href="/menu"
        className="flex min-h-12 flex-col items-center justify-center rounded-xl text-xs font-semibold text-tea"
      >
        <IconToolsKitchen2 size={22} aria-hidden />
        {labels.menu}
      </Link>
      <Link
        href="/book"
        className="flex min-h-12 flex-col items-center justify-center rounded-xl bg-turmeric text-xs font-bold text-ink"
      >
        <IconCalendarEvent size={22} aria-hidden />
        {labels.book}
      </Link>
      <a
        href={whatsappLink(whatsapp)}
        target="_blank"
        rel="noopener"
        className="flex min-h-12 flex-col items-center justify-center rounded-xl text-xs font-semibold text-tea"
      >
        <IconBrandWhatsapp size={22} aria-hidden />
        {labels.whatsapp}
      </a>
    </nav>
  );
}

/** Desktop and tablet floating WhatsApp button; bounces once after 3 s. */
export function WhatsAppFloat({ whatsapp, label }: { whatsapp: string; label: string }) {
  return (
    <a
      href={whatsappLink(whatsapp)}
      target="_blank"
      rel="noopener"
      aria-label={label}
      className="fixed right-7 bottom-7 z-40 hidden size-15 place-items-center rounded-full bg-[#1E7A4C] text-white shadow-[0_8px_24px_rgba(20,38,30,.3)] [animation:wa-bounce_1s_var(--ease-soft)_3s_1] md:grid"
    >
      <IconBrandWhatsapp size={30} aria-hidden />
    </a>
  );
}
