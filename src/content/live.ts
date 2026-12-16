import type { Example } from "./types";

/* Every string here may hold TeX, so every string is String.raw. */
const r = String.raw;

/**
 * Live examples: one worked example per unit whose main given can be changed.
 * `build` writes the parts that depend on that number; everything else is the
 * example as written in units.ts. At `base`, build must give back exactly what
 * units.ts says (qa/live-check.ts checks it), so the page opens unchanged.
 *
 * Every value's version is rendered at build time and CSS shows the one picked,
 * so the browser gets finished math and no math JavaScript.
 */
export type LiveFields = Partial<Pick<Example, "prompt" | "given" | "equation" | "work" | "answer" | "note">>;

export type Live = {
  /** What the student picks, as a phrase: "Pick another $v_i$". */
  ask: string;
  values: number[];
  /** The value the example is written for. */
  base: number;
  /** The pill's text for a value. */
  pill: (v: number) => string;
  build: (v: number) => LiveFields;
};

/** Up to two decimals, no trailing zeros: 11.25, 1.5, 4, -11. */
function num(n: number) {
  return String(Math.round(n * 100) / 100);
}

/** Thousands separators that TeX keeps tight: 56{,}315. */
function tex(n: number) {
  return Math.round(n).toLocaleString("en-US").replace(/,/g, "{,}");
}

const COUNT = ["", "one", "two", "three", "four"];
const ALL = ["", "both", "all three", "all four", "all five"];

export const LIVE: Record<string, Live> = {
  /* 00 Tools of physics */
  "mph-to-ms": {
    ask: r`Pick another speed`,
    values: [25, 35, 45, 55, 65],
    base: 35,
    pill: (v) => `${v} mi/h`,
    build: (v) => {
      const top = v * 1609;
      return {
        prompt: r`A car drives at ${v} mi/h. How fast is that in m/s?`,
        given: [r`$${v} \text{ mi/h}$`, r`$1 \text{ mi} = 1609 \text{ m}$`, r`$1 \text{ h} = 3600 \text{ s}$`],
        work: [
          r`${v}\,\frac{\cancel{\text{mi}}}{\cancel{\text{h}}} \times \frac{1609\text{ m}}{1\,\cancel{\text{mi}}} \times \frac{1\,\cancel{\text{h}}}{3600\text{ s}}`,
          r`= \frac{${v} \times 1609}{3600}\,\text{m/s} = \frac{${tex(top)}}{3600}\,\text{m/s}`,
        ],
        answer: r`$${(top / 3600).toFixed(2)} \text{ m/s}$`,
      };
    },
  },

  /* 01 Describing motion */
  stopping: {
    ask: r`Pick another $v_i$`,
    values: [10, 16, 22, 28, 34],
    base: 22,
    pill: (v) => `${v} m/s`,
    build: (v) => {
      const a = -v / 2;
      const d = v * 2 + 0.5 * a * 4;
      return {
        prompt: r`A car moving at ${v} m/s brakes and stops in 2 s. Find its acceleration and stopping distance.`,
        given: [r`$v_i = ${v} \text{ m/s}$`, r`$v_f = 0$ (stops)`, r`$t = 2 \text{ s}$`],
        work: [
          r`a = \frac{0 - ${v}}{2} = ${num(a)}\text{ m/s}^2`,
          r`d = (${v})(2) + \tfrac12(${num(a)})(2)^2 = ${num(v * 2)} - ${num(-a * 2)} = ${num(d)}\text{ m}`,
        ],
        answer: r`$a = ${num(a)} \text{ m/s}^2$ (slowing down), $d = ${num(d)} \text{ m}$`,
      };
    },
  },

  /* 02 Falling objects */
  "thrown-up": {
    ask: r`Pick another $v_i$`,
    values: [10, 15, 20, 25, 30],
    base: 20,
    pill: (v) => `${v} m/s`,
    build: (v) => {
      const h = (v * v) / 20;
      const up = v / 10;
      return {
        prompt: r`A ball is thrown straight up at ${v} m/s. How high does it go, and how long until it is back in your hand?`,
        given: [r`$v_i = ${v} \text{ m/s}$ (up, positive)`, r`$v_f = 0$ at the top`, r`$a = -10 \text{ m/s}^2$`],
        work: [
          r`0 = ${v}^2 + 2(-10)d \;\Rightarrow\; d = \frac{${v * v}}{20} = ${num(h)}\text{ m}`,
          r`0 = ${v} + (-10)t \;\Rightarrow\; t_{\text{up}} = ${num(up)}\text{ s}, \quad t_{\text{total}} = 2 \times ${num(up)} = ${num(2 * up)}\text{ s}`,
        ],
        answer: r`$${num(h)} \text{ m}$ high, back in $${num(2 * up)} \text{ s}$`,
      };
    },
  },

  /* 03 Newton's laws */
  "fbd-accel": {
    ask: r`Pick another friction force`,
    values: [10, 25, 40, 55, 70],
    base: 25,
    pill: (f) => `${f} N`,
    build: (f) => {
      const net = 70 - f;
      return {
        prompt: r`A 35 kg crate is pushed right by 50 N and 20 N, while friction pushes left with ${f} N. Find its acceleration.`,
        given: [r`$m = 35 \text{ kg}$`, r`$+50 \text{ N}$, $+20 \text{ N}$, $-${f} \text{ N}$`],
        work: [r`F_{\text{net}} = 50 + 20 - ${f} = ${net}\text{ N}`, r`a = \frac{${net}}{35}`],
        answer:
          net === 0
            ? r`$0 \text{ m/s}^2$: the forces balance, so its speed does not change`
            : r`$${(net / 35).toFixed(2)} \text{ m/s}^2$ to the right`,
      };
    },
  },

  /* 04 Circular motion and gravity */
  "car-curve": {
    ask: r`Pick another $v$`,
    values: [10, 15, 20, 25, 30],
    base: 20,
    pill: (v) => `${v} m/s`,
    build: (v) => ({
      prompt: r`A car drives at ${v} m/s around a curve of radius 100 m. What is its centripetal acceleration?`,
      given: [r`$v = ${v} \text{ m/s}$`, r`$r = 100 \text{ m}$`],
      work: [r`a_c = \frac{${v}^2}{100} = \frac{${v * v}}{100}`],
      answer: r`$${num((v * v) / 100)} \text{ m/s}^2$ toward the center of the curve`,
    }),
  },

  /* 05 Work, energy and power */
  coaster: {
    ask: r`Pick another drop height`,
    values: [5, 20, 30, 45, 80],
    base: 20,
    pill: (h) => `${h} m`,
    build: (h) => ({
      prompt: r`A roller coaster car starts at rest at the top of ${/^(8|11|18)/.test(String(h)) ? "an" : "a"} ${h} m drop. Ignoring friction, how fast is it going at the bottom?`,
      given: [r`$h = ${h} \text{ m}$`, r`$v_i = 0$`],
      work: [r`v = \sqrt{2gh} = \sqrt{2(10)(${h})} = \sqrt{${20 * h}}`],
      answer: r`$${num(Math.sqrt(20 * h))} \text{ m/s}$, whatever the car's mass`,
    }),
  },

  /* 06 Momentum and impulse */
  railcars: {
    ask: r`Pick how many cars wait at rest`,
    values: [1, 2, 3, 4],
    base: 4,
    pill: (n) => (n === 1 ? "1 car" : `${n} cars`),
    build: (n) => {
      const mass = 20000 * (n + 1);
      const v = 300000 / mass;
      const after = 0.5 * mass * v * v;
      return {
        prompt: r`A 20,000 kg rail car at 15 m/s hits ${COUNT[n]} identical ${n === 1 ? "car" : "cars"} at rest, and ${ALL[n]} couple together. Find their speed, and compare kinetic energy before and after.`,
        given: [r`$m = 20{,}000 \text{ kg}$ each`, r`$v_1 = 15 \text{ m/s}$`, `${n} ${n === 1 ? "car" : "cars"} at rest`],
        equation: r`m_1 v_1 = (${n + 1}m)\,v'`,
        work: [
          r`(20{,}000)(15) = 300{,}000\text{ kg·m/s} = (${tex(mass)})\,v' \;\Rightarrow\; v' = ${num(v)}\text{ m/s}`,
          r`KE_{\text{before}} = \tfrac12(20{,}000)(15)^2 = 2{,}250{,}000\text{ J}`,
          r`KE_{\text{after}} = \tfrac12(${tex(mass)})(${num(v)})^2 = ${tex(after)}\text{ J}`,
        ],
        answer: r`$${num(v)} \text{ m/s}$; kinetic energy drops from 2250 kJ to ${num(after / 1000)} kJ`,
        note: r`Momentum is conserved; kinetic energy is not. The missing ${num((2250000 - after) / 1000)} kJ became heat, sound and bent metal.`,
      };
    },
  },
};

/** An answer read aloud: "$a = -11 \text{ m/s}^2$ (slowing down)" becomes "a = −11 m/s² (slowing down)". */
export function spokenAnswer(rich: string) {
  return rich
    .replace(/\$([^$]*)\$/g, (_, t: string) =>
      t
        .replace(/\\text\{([^}]*)\}/g, "$1")
        .replace(/\{,\}/g, ",")
        .replace(/\^2/g, "²")
        .replace(/\\[,;]/g, " ")
        .replace(/-/g, "−"),
    )
    .replace(/\s+/g, " ")
    .trim();
}
