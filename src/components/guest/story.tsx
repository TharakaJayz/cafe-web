"use client";

import { useEffect, useRef, useState } from "react";

/** Large serif paragraph whose words darken as it scrolls through the screen. */
export function Story({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  const [lit, setLit] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return setLit(words.length);
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      setLit(Math.round(p * words.length));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [words.length]);

  return (
    <p ref={ref} className="max-w-[22em] font-display text-[28px] leading-[1.25] sm:text-4xl lg:text-[44px]">
      {words.map((w, i) => (
        <span
          key={i}
          className={
            i < lit ? "text-ink transition-colors duration-300" : "text-[#C9C0AE] transition-colors duration-300"
          }
        >
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
