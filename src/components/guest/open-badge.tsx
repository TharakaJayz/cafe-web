import { cn } from "@/lib/utils";

export function OpenBadge({ open, label, className }: { open: boolean; label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap",
        open ? "bg-tea-soft text-tea" : "bg-clay-soft text-clay-ink",
        className,
      )}
    >
      <span className="relative size-2.5 rounded-full bg-current">
        {open && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-current" />}
      </span>
      {label}
    </span>
  );
}
