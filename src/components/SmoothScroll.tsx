"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { allowsRichMotion, hasFinePointer } from "@/lib/capabilities";

/**
 * Lenis smooth scrolling for wheel input only. No snapping, no pinning and
 * no scroll-jacking: the page scrolls where you scroll it. Off for reduced
 * motion and for touch, where native scrolling is already right.
 */
let lenis: Lenis | null = null;

export function getLenis() {
  return lenis;
}

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (!allowsRichMotion() || !hasFinePointer()) return;

    lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 1,
      anchors: { offset: -120 },
      autoRaf: true,
    });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // New page: start at the top (or at its hash target) without easing.
  useEffect(() => {
    if (!lenis) return;
    if (window.location.hash) return;
    lenis.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
