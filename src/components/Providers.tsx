"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Honors the OS reduced-motion setting for every Motion animation. */
export function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
