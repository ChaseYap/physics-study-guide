import katex from "katex";
import { Fragment, type ReactNode } from "react";

/**
 * Server-only math rendering. KaTeX runs at build time, so the browser gets
 * finished HTML (plus MathML for screen readers) and no math JavaScript.
 */
function render(tex: string, displayMode: boolean) {
  return katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: false,
    output: "htmlAndMathml",
  });
}

/**
 * Widths, in ems of the surrounding text, of the inline math in the
 * first-screen ledes, measured with the KaTeX fonts loaded (qa/lede-math.mjs).
 * On a slow first visit those fonts arrive after the first paint; a box of the
 * final width keeps the lede's line breaks, and everything under it, from
 * moving when they do. Re-measure if a lede's math changes.
 */
const LOCKED_WIDTH: Record<string, number> = {
  "a = g": 2.48,
  "F_{\\text{net}} = ma": 4.59,
  "g = 10 \\text{ m/s}^2": 5.44,
};

/**
 * Punctuation right after inline math. KaTeX ends a superscript with a
 * zero-width space, so a line could break between "m/s²" and its full stop;
 * short math is kept on one line with the punctuation that follows it. Long
 * math is left free to break at its own operators, for narrow screens.
 */
const TRAILING = /^[.,;:!?)]+/;
const GLUE_MAX = 28;

/**
 * A number and its unit in prose ("70 N", "20 m/s") stay on one line: the
 * live examples change these numbers, so a break between them could appear
 * at any value. Only the space is changed, to a no-break space.
 */
const UNIT_GLUE = /(\d) (?=(?:N|m|s|kg|g|J|kJ|W|km|cm|mm|h|hp|lb|ft|in|mi)(?![A-Za-z]))/g;

/** Prose with inline math between $ signs. */
export function Rich({ text, as: Tag = "span", className }: { text: string; as?: "span" | "p" | "div"; className?: string }) {
  const parts = text.split("$");
  const out: ReactNode[] = [];
  let carry = 0;
  parts.forEach((raw, i) => {
    if (i % 2 === 0) {
      const part = raw.slice(carry).replace(UNIT_GLUE, "$1\u00a0");
      carry = 0;
      if (part) out.push(<Fragment key={i}>{part}</Fragment>);
      return;
    }
    const math = (
      <span
        key={i}
        className={LOCKED_WIDTH[raw] ? "math-lock" : undefined}
        style={LOCKED_WIDTH[raw] ? { width: `${LOCKED_WIDTH[raw]}em` } : undefined}
        dangerouslySetInnerHTML={{ __html: render(raw, false) }}
      />
    );
    const punct = raw.length <= GLUE_MAX ? (parts[i + 1] ?? "").match(TRAILING)?.[0] : undefined;
    if (punct) {
      carry = punct.length;
      out.push(
        <span key={`g${i}`} className="math-glue">
          {math}
          {punct}
        </span>,
      );
    } else {
      out.push(math);
    }
  });
  return <Tag className={className}>{out}</Tag>;
}

/** One line of display math. */
export function MathLine({ tex, className }: { tex: string; className?: string }) {
  return <div className={`math-line ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: render(tex, true) }} />;
}

/** Render TeX to an HTML string, for passing into client components. */
export function texToHtml(tex: string, displayMode = false) {
  return render(tex, displayMode);
}

/**
 * A spoken form of a short equation, for button names: KaTeX's MathML is not
 * read as a button's name, so the drill labels its choices with this instead.
 * "v_f^2 = v_i^2 + 2ad" becomes "v f² = v i² + 2 a d"; fractions read "a over b".
 */
export function texToSpoken(tex: string) {
  const kept: string[] = [];
  const keep = (s: string) => `\u0000${kept.push(s) - 1}\u0001`;
  let s = tex
    .replace(/\\text\{([^}]*)\}/g, (_, t: string) => keep(t))
    .replace(/\b(PE|KE)\b/g, (m) => keep(m))
    .replace(/\\t?frac12/g, " ½ ")
    .replace(/\^\{2\}|\^2/g, "²")
    .replace(/_\{([^}]*)\}/g, " $1 ")
    .replace(/_(\w)/g, " $1 ")
    .replace(/\\Delta\s*/g, " Δ ")
    .replace(/\\mu\s*/g, " μ ")
    .replace(/\\pi\s*/g, " π ");
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\t?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a: string, b: string) => ` ${a} ${keep("over")} ${b} `);
  }
  s = s
    .replace(/'/g, ` ${keep("prime")}`)
    .replace(/[{}\\]/g, " ")
    .replace(/([A-Za-z0-9])(?=[A-Za-z])/g, "$1 ")
    .replace(/\u0000(\d+)\u0001/g, (_, i: string) => kept[Number(i)])
    .replace(/\s+/g, " ")
    .replace(/ (²|\))/g, "$1")
    .replace(/\( /g, "(")
    .trim();
  return s;
}

/** Render a $-delimited string to an HTML string, for client components. */
export function richToHtml(text: string) {
  return text
    .split("$")
    .map((part, i) => (i % 2 === 1 ? render(part, false) : escapeHtml(part)))
    .join("");
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
