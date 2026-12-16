"use client";

import { useSyncExternalStore } from "react";

/** Shared easing and durations, mirrored from tokens.css for Motion. */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const DUR = { press: 0.1, small: 0.18, panel: 0.28, page: 0.45 } as const;

function subscribeMedia(query: string) {
  return (cb: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  };
}

function useMedia(query: string, serverValue: boolean) {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export function useReducedMotion() {
  return useMedia("(prefers-reduced-motion: reduce)", false);
}

export function useFinePointer() {
  return useMedia("(hover: hover) and (pointer: fine)", false);
}
