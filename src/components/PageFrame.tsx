import { ViewTransition, type ReactNode } from "react";
import { MotionFallback } from "./MotionFallback";

/**
 * Wraps each page so route changes crossfade with an 8px rise through the
 * View Transitions API. Browsers without it get the same move from Motion.
 * Lives in each page, not the layout, because layouts never unmount.
 */
export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <MotionFallback>{children}</MotionFallback>
    </ViewTransition>
  );
}
