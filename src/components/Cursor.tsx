"use client";

import { motion, useMotionValue, useSpring, animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { allowsRichMotion, hasFinePointer } from "@/lib/capabilities";

type Mode = "idle" | "link" | "view" | "tag" | "text" | "field" | "hidden";

const SPRING = { stiffness: 400, damping: 30, mass: 0.5 };
const FIELD = "input, textarea, select, [contenteditable='true']";
const LINK = "a, button, summary, label, [role='button'], [role='tab']";
const TEXT = "p, li, h1, h2, h3, h4, blockquote, .katex, dd, dt";
// Ink-filled targets (solid buttons, and outline buttons, which fill on hover):
// the ink ring and dot would vanish on them, so the cursor turns light there.
// (Not an attribute selector: the tone itself is set on <html>, which every
// target sits inside.)
const DARK = ".btn";

/**
 * Custom cursor for mouse and trackpad users only.
 * The dot tracks the pointer exactly; the ring follows on a spring.
 * Everything is driven by motion values and refs: moving the mouse never
 * re-renders React. State comes from event delegation on data-cursor.
 *
 * "view" fills the ring and writes its label inside (the hero's "Push").
 * "tag" keeps the small ring and dot and hangs the label beside them, for
 * pointing at something the filled ring would cover (a piece in the hero).
 * An element whose data-cursor changes under a still pointer dispatches
 * "cursor:refresh" on window so the cursor reads it again.
 *
 * The ring is drawn at its largest size (the 90 px "Push" disc) and scaled
 * down for every other mode: a browser that scales a small circle up shows a
 * soft, blocky edge, while scaling a large one down stays sharp.
 */
/** Ring scale per mode, as a fraction of the full 90 px disc (36 px at rest). */
const RING = { idle: 0.4, link: 0.68, view: 1, tag: 0.4, text: 0.18, field: 0.4, hidden: 0.4 } as const;
export function Cursor() {
  const [on, setOn] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, SPRING);
  const ry = useSpring(y, SPRING);
  const ringScale = useSpring(RING.idle, SPRING);
  const ringOpacity = useMotionValue(1);
  const fillOpacity = useMotionValue(0);
  const dotOpacity = useMotionValue(1);
  const labelOpacity = useMotionValue(0);
  const labelRef = useRef<HTMLSpanElement>(null);
  const mode = useRef<Mode>("idle");

  useEffect(() => {
    if (!hasFinePointer() || !allowsRichMotion()) return;
    const root = document.documentElement;
    root.dataset.cursor = "on";
    // One-time switch from "off" to "on"; not per-frame state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOn(true);

    const fade = { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const };

    const setMode = (next: Mode, label?: string) => {
      if (next === mode.current && next !== "view" && next !== "tag") return;
      mode.current = next;
      root.dataset.cursorMode = next;
      ringScale.set(RING[next]);
      animate(fillOpacity, next === "view" ? 1 : 0, fade);
      animate(labelOpacity, next === "view" || next === "tag" ? 1 : 0, fade);
      animate(ringOpacity, next === "field" || next === "hidden" ? 0 : 1, fade);
      animate(dotOpacity, next === "field" || next === "hidden" || next === "view" ? 0 : 1, fade);
      if (labelRef.current && label) labelRef.current.textContent = label;
    };

    const resolve = (target: EventTarget | null) => {
      if (target instanceof Element && target.closest(DARK)) root.dataset.cursorTone = "light";
      else delete root.dataset.cursorTone;
      if (!(target instanceof Element)) return setMode("idle");
      if (target.closest(FIELD)) return setMode("field");
      const tagged = target.closest<HTMLElement>("[data-cursor]");
      if (tagged) {
        const kind = tagged.dataset.cursor;
        if (kind === "view") return setMode("view", tagged.dataset.cursorLabel || "View");
        if (kind === "tag") return setMode("tag", tagged.dataset.cursorLabel || "");
        if (kind === "link") return setMode("link");
        if (kind === "text") return setMode("text");
        if (kind === "hide") return setMode("hidden");
      }
      if (target.closest(LINK)) return setMode("link");
      if (target.closest(TEXT)) return setMode("text");
      setMode("idle");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      x.set(e.clientX);
      y.set(e.clientY);
    };
    let last: EventTarget | null = null;
    const onOver = (e: PointerEvent) => {
      last = e.target;
      resolve(e.target);
    };
    const onRefresh = () => resolve(last);
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) setMode("hidden");
    };
    const onDown = () => ringScale.set(ringScale.get() * 0.85);
    const onUp = (e: PointerEvent) => {
      mode.current = "hidden"; // force re-apply
      resolve(e.target);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onLeave, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("cursor:refresh", onRefresh);
    return () => {
      delete root.dataset.cursor;
      delete root.dataset.cursorTone;
      delete root.dataset.cursorMode;
      window.removeEventListener("cursor:refresh", onRefresh);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [x, y, ringScale, ringOpacity, fillOpacity, dotOpacity, labelOpacity]);

  if (!on) return null;

  return (
    <div className="cursor-root" aria-hidden="true">
      <motion.div className="cursor-ring" style={{ x: rx, y: ry, opacity: ringOpacity }}>
        <motion.div className="cursor-ring-circle" style={{ scale: ringScale }} />
        <motion.div
          className="cursor-ring-circle"
          style={{ scale: ringScale, opacity: fillOpacity, background: "var(--ink)" }}
        />
        <motion.span ref={labelRef} className="cursor-label" style={{ opacity: labelOpacity }}>
          View
        </motion.span>
      </motion.div>
      <motion.div className="cursor-dot" style={{ x, y, opacity: dotOpacity }} />
    </div>
  );
}
