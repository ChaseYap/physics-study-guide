"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { EASE } from "@/lib/motion-prefs";

export type DrillItem = {
  id: string;
  unit: string;
  scenarioHtml: string;
  choicesHtml: string[];
  /** Spoken names for the choices (the rendered math is hidden from screen readers). */
  choicesSpoken: string[];
  answer: number;
  reasonHtml: string;
};

/**
 * One question at a time: read the situation, pick the equation from four.
 * Math arrives pre-rendered from the server, so no KaTeX ships to the browser.
 */
export function EquationDrill({ items }: { items: DrillItem[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = index >= items.length;
  const item = items[Math.min(index, items.length - 1)];
  // Where keyboard focus goes after each step; read only in ref callbacks (commit time).
  const focusNext = useRef(false);
  const focusFirst = useRef(false);
  const focusIfFlagged = (el: HTMLElement | null, flag: typeof focusNext) => {
    if (el && flag.current) {
      flag.current = false;
      el.focus({ preventScroll: true });
    }
  };

  const choose = (i: number) => {
    if (picked !== null) return;
    focusNext.current = true;
    setPicked(i);
    if (i === item.answer) setScore((s) => s + 1);
  };

  const next = () => {
    focusFirst.current = true;
    setPicked(null);
    setIndex((i) => i + 1);
  };

  const restart = () => {
    focusFirst.current = true;
    setPicked(null);
    setScore(0);
    setIndex(0);
  };

  return (
    <div className="example" style={{ padding: "clamp(22px, 3vw, 36px)", display: "grid", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <p className="t-small" style={{ margin: 0 }} aria-live="polite">
          {done ? "Finished" : `Question ${index + 1} of ${items.length}, from unit ${item.unit}`}
        </p>
        <p className="t-small num" style={{ margin: 0 }}>
          {score} correct
        </p>
      </div>
      <div style={{ height: 2, background: "var(--rule)", borderRadius: 2, overflow: "hidden" }} aria-hidden="true">
        <motion.div
          style={{ height: "100%", background: "var(--ink)", transformOrigin: "left center" }}
          animate={{ scaleX: (done ? items.length : index) / items.length }}
          transition={{ duration: 0.28, ease: EASE }}
        />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            style={{ display: "grid", gap: 20, justifyItems: "start" }}
          >
            <p className="t-h2" style={{ margin: 0 }} tabIndex={-1} ref={(el) => focusIfFlagged(el, focusFirst)}>
              {score} of {items.length}
            </p>
            <p className="muted prose-measure" style={{ margin: 0 }}>
              {score === items.length
                ? "Every pick right. You know which line of the formula sheet to reach for."
                : "Go back to the units behind the ones you missed, then run the drill again."}
            </p>
            <button type="button" className="btn" onClick={restart}>
              Run the drill again
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.28, ease: EASE }}
            style={{ display: "grid", gap: 22 }}
          >
            <p className="t-h3" style={{ margin: 0, maxWidth: "32em", lineHeight: 1.3 }} dangerouslySetInnerHTML={{ __html: item.scenarioHtml }} />
            <div role="group" aria-label="Pick the equation" className="drill-choices">
              {item.choicesHtml.map((html, i) => {
                const state = picked === null ? "idle" : i === item.answer ? "right" : i === picked ? "wrong" : "dim";
                return (
                  <button
                    key={i}
                    type="button"
                    className="drill-choice"
                    ref={i === 0 ? (el) => focusIfFlagged(el, focusFirst) : undefined}
                    data-state={state}
                    aria-pressed={picked === i}
                    disabled={picked !== null && state === "dim"}
                    onClick={() => choose(i)}
                  >
                    <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
                    <span className="visually-hidden">{item.choicesSpoken[i]}</span>
                    <span className="visually-hidden">
                      {state === "right" ? " (correct)" : state === "wrong" ? " (your pick, not correct)" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              <AnimatePresence initial={false}>
                {picked !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: EASE }}
                    style={{ display: "grid", gap: 16, justifyItems: "start" }}
                  >
                    <p style={{ margin: 0 }} className="prose-measure">
                      <strong style={{ fontFamily: "var(--font-display)", fontWeight: 560 }}>
                        {picked === item.answer ? "Right. " : "Not that one. "}
                      </strong>
                      <span dangerouslySetInnerHTML={{ __html: item.reasonHtml }} />
                    </p>
                    <button type="button" className="btn" onClick={next} ref={(el) => focusIfFlagged(el, focusNext)}>
                      {index === items.length - 1 ? "See your score" : "Next question"}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
