"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/**
 * "Try first" self-test mode for worked examples.
 *
 * The switch sets data-try-first on its section. CSS then hides each example's
 * Work and Answer steps until that example is revealed (data-revealed on the
 * article), so the student can work the problem before reading the solution.
 * The choice is remembered on this device.
 */
const KEY = "arcwise-try-first";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function read() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}
function write(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* private mode: the switch still works for this visit */
  }
  listeners.forEach((l) => l());
}

export function TryFirstSwitch() {
  const on = useSyncExternalStore(subscribe, read, () => false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const section = ref.current?.closest("section");
    if (!section) return;
    section.dataset.tryFirst = on ? "on" : "off";
    if (on) section.querySelectorAll<HTMLElement>("[data-revealed]").forEach((el) => delete el.dataset.revealed);
  }, [on]);

  return (
    <button ref={ref} type="button" role="switch" aria-checked={on} className="switch" onClick={() => write(!on)}>
      <span className="switch-track" aria-hidden="true">
        <span className="switch-knob" />
      </span>
      <span>Try first: hide the work until I ask</span>
    </button>
  );
}

/**
 * Shown in place of Work and Answer while Try first is on and the example is
 * still hidden. Rendered only while the switch is on, so the page HTML does not
 * carry a hidden copy of this prompt in every example.
 */
export function ExampleGate() {
  const on = useSyncExternalStore(subscribe, read, () => false);
  if (!on) return null;
  return (
    <li className="example-step example-gate">
      <div className="example-step-label">Work</div>
      <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
        <p className="muted" style={{ margin: 0 }}>
          Work it out on paper, then check yourself.
        </p>
        <button
          type="button"
          className="btn-quiet"
          onClick={(e) => {
            const article = e.currentTarget.closest("article");
            if (!article) return;
            article.dataset.revealed = "true";
            article.querySelector<HTMLElement>(".step-hideable")?.focus();
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Show the work and answer
        </button>
      </div>
    </li>
  );
}
