"use client";

import Link from "next/link";
import { motion, useMotionValue } from "motion/react";
import { ViewTransition, type ReactNode } from "react";
import { EASE } from "@/lib/motion-prefs";

/**
 * A unit in the index. The number and title morph into the unit page's
 * heading (shared element view transition). On fine pointers a soft light
 * follows the cursor inside the card, moved with transform only.
 */
export function UnitCard({
  slug,
  number,
  title,
  summary,
  figure,
  counts,
  href,
}: {
  href?: string;
  slug: string;
  number: ReactNode;
  title: string;
  summary: ReactNode;
  figure: ReactNode;
  counts: ReactNode;
}) {
  const lx = useMotionValue(0);
  const ly = useMotionValue(0);

  return (
    <Link
      href={href ?? `/units/${slug}`}
      prefetch={true}
      className="unit-card"
      data-cursor="view"
      data-cursor-label="Open"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        lx.set(e.clientX - rect.left);
        ly.set(e.clientY - rect.top);
      }}
    >
      <motion.span className="card-light" style={{ x: lx, y: ly }} aria-hidden="true" />
      <div className="figure">
        {figure}
        <motion.span
          className="figure-mask"
          aria-hidden="true"
          initial={{ scaleY: 1 }}
          whileInView={{ scaleY: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
      </div>
      <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
        <ViewTransition name={`unit-${slug}`} share="morph" default="none">
          <h3 className="t-h3" style={{ display: "flex", gap: 14, alignItems: "baseline", width: "fit-content" }}>
            <span className="num muted" style={{ fontSize: "0.8em" }}>{number}</span>
            <span>{title}</span>
          </h3>
        </ViewTransition>
        <p className="muted" style={{ margin: 0, fontSize: "1rem", lineHeight: 1.55 }}>{summary}</p>
      </div>
      <p className="t-small card-counts" style={{ margin: 0 }}>{counts}</p>
    </Link>
  );
}
