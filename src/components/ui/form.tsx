"use client";

import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";
import { IconAlertCircle, IconMinus, IconPlus } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export const inputClass =
  "block w-full min-h-12 rounded-[14px] border-[1.5px] border-line bg-white px-4 text-base text-ink placeholder:text-muted/70 focus:border-tea focus:ring-4 focus:ring-tea-soft focus:outline-none disabled:bg-sand disabled:text-muted aria-invalid:border-clay";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("mt-4 mb-1.5 block text-[15px] font-semibold first:mt-0", className)} {...props} />;
}

export function ErrorText({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-clay" data-error>
      <IconAlertCircle size={16} aria-hidden className="shrink-0" />
      {children}
    </p>
  );
}

export function Hint({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("mt-1.5 text-sm text-muted", className)} {...props} />;
}

type FieldProps = {
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  optional?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode;
};

/** Label + control + inline error. The error is announced and linked to the control. */
export function Field({ label, error, hint, optional, className, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <Label htmlFor={id}>
        {label} {optional && <span className="font-normal text-muted">({optional})</span>}
      </Label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      <div aria-live="polite">
        <ErrorText id={errorId}>{error}</ErrorText>
      </div>
      {hint && <Hint id={hintId}>{hint}</Hint>}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, ComponentProps<"input">>(function TextInput(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(inputClass, className)} {...props} />;
});

export const TextArea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(function TextArea(
  { className, ...props },
  ref,
) {
  return <textarea ref={ref} rows={3} className={cn(inputClass, "min-h-24 resize-y py-3", className)} {...props} />;
});

export function SelectInput({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(inputClass, "pr-8", className)} {...props} />;
}

/** On/off switch (role="switch"). `size="lg"` for the big dashboard switches. */
export function Switch({
  checked,
  onChange,
  label,
  size = "md",
  className,
  ...props
}: Omit<ComponentProps<"button">, "onChange"> & {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  size?: "md" | "lg";
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative shrink-0 rounded-full transition-colors duration-200",
        size === "lg" ? "h-10 w-[72px]" : "h-8 w-14",
        checked ? "bg-tea" : "bg-stone",
        // Bigger invisible tap area around the small switch.
        "before:absolute before:-inset-2 before:content-['']",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-[3px] left-[3px] rounded-full bg-white shadow transition-transform duration-200",
          size === "lg" ? "size-[34px]" : "size-[26px]",
          checked && (size === "lg" ? "translate-x-8" : "translate-x-6"),
        )}
      />
    </button>
  );
}

/** − value + control. */
export function Stepper({
  value,
  min = 0,
  max = 99,
  onChange,
  decreaseLabel,
  increaseLabel,
  size = "md",
  label,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
  size?: "md" | "sm";
  label?: string;
}) {
  const btn = cn(
    "grid place-items-center rounded-full text-tea transition-colors hover:bg-tea-soft disabled:opacity-35 disabled:hover:bg-transparent",
    size === "md" ? "size-[52px]" : "size-11",
  );
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex shrink-0 items-center rounded-full border-[1.5px] border-line bg-white"
    >
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={decreaseLabel}>
        <IconMinus size={size === "md" ? 22 : 18} aria-hidden />
      </button>
      <output aria-live="polite" className={cn("text-center font-bold", size === "md" ? "min-w-12 text-xl" : "min-w-7 text-[17px]")}>
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={increaseLabel}>
        <IconPlus size={size === "md" ? 22 : 18} aria-hidden />
      </button>
    </div>
  );
}

/** Chips scroll sideways on phones (snap) and wrap on wider screens. */
export function ChipRow({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&>*]:snap-start",
        className,
      )}
      {...props}
    />
  );
}

/** Numbered step card used on the booking and pre-order forms. */
export function StepCard({
  n,
  title,
  children,
  className,
  ...props
}: ComponentProps<"section"> & { n: number; title: ReactNode }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={cn("mb-4 rounded-[22px] border border-line bg-card p-5 md:p-7", className)}
      {...props}
    >
      <h2 id={id} className="mb-4 flex items-center gap-3 text-[22px]">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tea font-sans text-[15px] font-bold text-white">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Banner({
  tone = "warn",
  icon,
  children,
  className,
}: {
  tone?: "warn" | "ok";
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-4 flex items-start gap-3 rounded-2xl px-4 py-3.5 text-[15px]",
        tone === "warn" ? "bg-clay-soft text-clay-ink" : "bg-tea-soft text-tea",
        className,
      )}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div>{children}</div>
    </div>
  );
}

/** Scrolls to and focuses the first field with an error. */
export function focusFirstError(root: HTMLElement | null) {
  requestAnimationFrame(() => {
    const target = root?.querySelector<HTMLElement>('[aria-invalid="true"], [data-error-anchor="true"]');
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
  });
}
