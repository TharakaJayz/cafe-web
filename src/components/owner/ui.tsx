import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page title with a plain-words line under it and an optional action on the right (below on phones). */
export function PageHeader({
  title,
  text,
  action,
}: {
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="text-[32px] md:text-[40px]">{title}</h1>
        {text && <p className="mt-1.5 max-w-[46em] text-muted">{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-[20px] border border-line bg-white p-5 md:p-[22px]", className)} {...props} />;
}

type Tone = "ok" | "new" | "no" | "grey";
const tones: Record<Tone, string> = {
  ok: "bg-tea-soft text-tea",
  new: "bg-honey text-honey-ink",
  no: "bg-clay-soft text-clay",
  grey: "bg-sand text-sand-ink",
};

export function Pill({ tone = "ok", className, ...props }: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap", tones[tone], className)}
      {...props}
    />
  );
}

export function EmptyState({ title, text, action }: { title: ReactNode; text?: ReactNode; action?: ReactNode }) {
  return (
    <Card className="text-center md:py-10">
      <h2 className="font-sans text-lg font-bold">{title}</h2>
      {text && <p className="mx-auto mt-1 max-w-md text-muted">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </Card>
  );
}

/** Pill tone for each booking / pre-order status. */
export const statusTone: Record<string, Tone> = {
  new: "new",
  confirmed: "ok",
  declined: "no",
  preparing: "ok",
  ready: "ok",
  collected: "grey",
};
