import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Chip({ active, className, ...props }: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
        active ? "border-tea bg-tea text-white" : "border-line bg-card hover:border-tea",
        "disabled:cursor-not-allowed disabled:line-through disabled:opacity-45",
        className,
      )}
      {...props}
    />
  );
}
