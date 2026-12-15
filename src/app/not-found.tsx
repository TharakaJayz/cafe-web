import { IconBrandWhatsapp } from "@tabler/icons-react";
import { ButtonLink } from "@/components/ui/button";
import { HillsScene } from "@/components/ui/illustrations";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center md:py-24">
      <div className="mx-auto mb-7 aspect-[5/6] w-44 overflow-hidden rounded-t-full rounded-b-2xl">
        <HillsScene night />
      </div>
      <h1 className="mb-3 text-4xl md:text-5xl">This page wandered off</h1>
      <p className="text-lg text-muted">Maybe it went up Ella Rock. Try one of these instead.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/menu">See the menu</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Home
        </ButtonLink>
        <ButtonLink href="/" variant="ghost">
          <IconBrandWhatsapp size={18} aria-hidden />
          WhatsApp us
        </ButtonLink>
      </div>
    </main>
  );
}
