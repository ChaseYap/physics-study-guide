"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE, DUR } from "@/lib/motion-prefs";

/**
 * Plays once when the block first scrolls into view: opacity and an 16px
 * rise. Under reduced motion, MotionConfig drops the rise and keeps a fade.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -8% 0px" }}
      transition={{ duration: DUR.page, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}
