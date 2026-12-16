"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { EASE } from "@/lib/motion-prefs";
import { getLenis } from "./SmoothScroll";

/**
 * Sticky in-page tabs for a unit. The underline slides to the section you
 * are reading (shared layoutId), and a click scrolls there.
 */
export function SectionTabs({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const targets = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-130px 0px -55% 0px", threshold: 0 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav className="section-tabs" aria-label="On this page">
      <div className="wrap">
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="tab-link t-ui"
                data-active={active === s.id}
                aria-current={active === s.id ? "location" : undefined}
                onClick={(e) => {
                  const lenis = getLenis();
                  const el = document.getElementById(s.id);
                  if (!el) return;
                  e.preventDefault();
                  history.replaceState(null, "", `#${s.id}`);
                  if (lenis) lenis.scrollTo(el, { offset: -128 });
                  else el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
                  setActive(s.id);
                }}
              >
                {s.label}
                {active === s.id && (
                  <motion.span layoutId="section-tab-bar" className="tab-bar" transition={{ duration: 0.28, ease: EASE }} />
                )}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
