"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The live example's helper. Picking a value is plain HTML and CSS (a radio
 * group; `:has()` shows that value's version), so this only adds two things:
 * it says the new answer to screen readers, and it briefly marks the lines
 * that changed. With Try first on and the example not yet revealed, it says
 * only that the work changed, so it never gives the answer away.
 */
export function LiveAnnounce({ answers }: { answers: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const set = ref.current?.closest("fieldset");
    const article = set?.closest("article");
    if (!set || !article) return;
    const onChange = (e: Event) => {
      const input = e.target as HTMLInputElement;
      if (!input.matches(".live-in")) return;
      const i = Number(input.dataset.i);
      const picked = input.nextElementSibling?.textContent ?? "";
      const hidden = !!article.closest('[data-try-first="on"]') && !article.dataset.revealed;
      setMsg(hidden ? `${picked}: the work and answer are redone.` : `${picked}: ${answers[i]}`);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      article.querySelectorAll<HTMLElement>(`.live-var[data-v="${i}"]`).forEach((el) => {
        el.classList.remove("live-flash");
        void article.offsetWidth;
        el.classList.add("live-flash");
      });
    };
    set.addEventListener("change", onChange);
    return () => set.removeEventListener("change", onChange);
  }, [answers]);

  return (
    <p ref={ref} className="visually-hidden" aria-live="polite">
      {msg}
    </p>
  );
}
