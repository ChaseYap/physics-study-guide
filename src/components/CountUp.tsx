"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useRef } from "react";
import { EASE } from "@/lib/motion-prefs";

/**
 * Counts from 0 to `value` the first time it scrolls into view.
 * Writes straight to the DOM (no re-renders). The server renders the final
 * number, so it is correct without JavaScript and for screen readers.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const armed = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!armed.current) {
      armed.current = true;
      el.textContent = "0";
    }
    // Printing before the stats scrolled into view would otherwise print 0.
    const settle = () => {
      el.textContent = String(value);
    };
    window.addEventListener("beforeprint", settle);
    return () => window.removeEventListener("beforeprint", settle);
  }, [value]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || !armed.current) return;
    const controls = animate(0, value, {
      duration: 1.1,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className={className} aria-label={String(value)}>
      {value}
    </span>
  );
}
