"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { allowsRichMotion, hasFinePointer } from "@/lib/capabilities";

const RADIUS = 80; // px beyond the element's edge where the pull starts
const STRENGTH = 0.28;
const MAX = 14; // px

/**
 * Pulls its child toward the cursor when the pointer comes within ~80px.
 * Pure transform via motion values; inert on touch and reduced motion.
 */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 260, damping: 22, mass: 0.6 });
  const y = useSpring(ty, { stiffness: 260, damping: 22, mass: 0.6 });

  useEffect(() => {
    if (!hasFinePointer() || !allowsRichMotion()) return;
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let last: PointerEvent | null = null;

    const update = () => {
      frame = 0;
      if (!last) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = last.clientX - cx;
      const dy = last.clientY - cy;
      // Distance from the pointer to the button's edge box.
      const ex = Math.max(Math.abs(dx) - rect.width / 2, 0);
      const ey = Math.max(Math.abs(dy) - rect.height / 2, 0);
      const edge = Math.hypot(ex, ey);
      if (edge < RADIUS) {
        const falloff = 1 - edge / RADIUS;
        tx.set(clamp(dx * STRENGTH * falloff, MAX));
        ty.set(clamp(dy * STRENGTH * falloff, MAX));
      } else {
        tx.set(0);
        ty.set(0);
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [tx, ty]);

  return (
    <motion.div ref={ref} className={className} style={{ x, y, display: "inline-flex" }}>
      {children}
    </motion.div>
  );
}

function clamp(v: number, m: number) {
  return Math.max(-m, Math.min(m, v));
}
