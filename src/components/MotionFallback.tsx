"use client";

import { animate } from "motion";
import { useEffect, useRef, type ReactNode } from "react";

let firstPage = true;

/**
 * Page-enter fallback for browsers without the View Transitions API.
 * Skips the first page load (the hero has its own entrance) and does nothing
 * where view transitions already handle the move.
 */
export function MotionFallback({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (firstPage) {
      firstPage = false;
      return;
    }
    if (!el || "startViewTransition" in document) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const controls = animate(el, { opacity: [0, 1], transform: ["translateY(8px)", "translateY(0px)"] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, []);

  return <div ref={ref}>{children}</div>;
}
