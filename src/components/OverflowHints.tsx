"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Marks equation lines that are wider than their column (phones, mostly) with
 * data-overflow="more", so CSS fades the right edge to say "scroll for the rest".
 * The fade lifts once the line is scrolled to its end. Sizes are re-checked
 * when a line resizes, which also covers solutions that open later.
 */
export function OverflowHints() {
  const pathname = usePathname();

  useEffect(() => {
    const update = (el: HTMLElement) => {
      const more = el.scrollWidth - el.clientWidth > 1 && el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      if (more) el.dataset.overflow = "more";
      else delete el.dataset.overflow;
    };
    const lines = Array.from(document.querySelectorAll<HTMLElement>(".math-line"));
    const ro = new ResizeObserver((entries) => entries.forEach((e) => update(e.target as HTMLElement)));
    lines.forEach((el) => {
      update(el);
      ro.observe(el);
    });
    const onScroll = (e: Event) => {
      const el = e.target;
      if (el instanceof HTMLElement && el.classList.contains("math-line")) update(el);
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      ro.disconnect();
      document.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [pathname]);

  return null;
}
