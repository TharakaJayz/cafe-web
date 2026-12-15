import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "main" | "outline" | "dark" | "ghost";
type Size = "md" | "sm";

const base =
  "relative isolate inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-6 font-semibold transition-[color,transform] duration-200 active:scale-[.98] disabled:opacity-50";
const variants: Record<Variant, string> = {
  // Turmeric fill sweeps in from the left on hover.
  main: "bg-turmeric text-ink before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-turmeric-2 before:transition-transform before:duration-300 before:ease-[var(--ease-soft)] hover:before:scale-x-100",
  outline: "border-[1.5px] border-tea text-tea hover:bg-tea-soft",
  dark: "bg-tea text-white hover:bg-tea-2",
  ghost: "text-tea hover:bg-tea-soft",
};
const sizes: Record<Size, string> = { md: "", sm: "min-h-10 px-4 text-sm" };

export function buttonClass(variant: Variant = "main", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "main",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "main",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
