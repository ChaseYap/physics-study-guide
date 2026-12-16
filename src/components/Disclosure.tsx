"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * Hidden answer with a button to show it. The body stays in the page, hidden
 * with CSS (not the hidden attribute, which Tailwind locks with a layered
 * !important), so the print stylesheet can show every solution. Opening plays
 * a short rise (opacity and 8px, 280ms).
 */
export function Disclosure({
  children,
  showLabel = "Show solution",
  hideLabel = "Hide solution",
  context,
  className,
}: {
  children: ReactNode;
  /** On the wrapper, for a parent grid that places the button and the body apart. */
  className?: string;
  showLabel?: string;
  hideLabel?: string;
  /** Read after the label by screen readers, so repeated buttons differ ("for problem 3"). */
  context?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <button
        type="button"
        className="btn-quiet"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style={{ transition: "transform 180ms var(--ease)", transform: open ? "rotate(45deg)" : "none" }}>
          <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        {open ? hideLabel : showLabel}
        {context && <span className="visually-hidden"> {context}</span>}
      </button>
      <div id={id} className="disclosure-body" data-open={open ? "true" : undefined}>
        {children}
      </div>
    </div>
  );
}
