import { IconArrowLeft, IconTools } from "@tabler/icons-react";
import { ButtonLink } from "./button";

/** Placeholder for screens planned in docs/screens.md but not built yet. */
export function ComingSoon({
  title,
  screen,
  items,
  backHref = "/",
}: {
  title: string;
  screen: string;
  items: string[];
  backHref?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 pb-28 md:py-20">
      <span className="mb-5 grid size-16 place-items-center rounded-full bg-tea-soft text-tea">
        <IconTools size={30} aria-hidden />
      </span>
      <p className="text-sm font-semibold text-tea">{screen} · coming in the next update</p>
      <h1 className="mt-2 mb-4 text-4xl md:text-5xl">{title}</h1>
      <p className="mb-3 text-muted">Planned for this screen:</p>
      <ul className="mb-8 list-disc space-y-1.5 pl-5">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <ButtonLink href={backHref} variant="outline">
        <IconArrowLeft size={18} aria-hidden />
        Back
      </ButtonLink>
    </div>
  );
}
