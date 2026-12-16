/**
 * The class conventions every example follows. The home page lists all of
 * them; each unit page repeats the ones its examples depend on.
 */
const r = String.raw;

export const conventions = [
  { key: "gravity", term: "Gravity", body: r`$g = 10 \text{ m/s}^2$ unless a problem says 9.8.` },
  { key: "falling", term: "Falling", body: r`Down is positive: $a = +10 \text{ m/s}^2$.` },
  { key: "thrown", term: "Thrown up", body: r`Up is positive: $a = -10 \text{ m/s}^2$ on the way up.` },
  { key: "symbols", term: "Symbols", body: r`$v_i$, $v_f$, $d$, $t$, $a$; projectiles add $d_x$, $d_y$, $v_x$, $v_{iy}$.` },
  { key: "units", term: "Units", body: r`Meters, kilograms, seconds before you substitute.` },
] as const;

type Key = (typeof conventions)[number]["key"];

const byUnit: Record<string, Key[]> = {
  "tools-of-physics": ["units"],
  "describing-motion": ["symbols", "units"],
  "falling-objects": ["gravity", "falling", "thrown", "symbols"],
  "newtons-laws": ["gravity", "units"],
  "circular-motion": ["gravity", "units"],
  "work-energy-power": ["gravity", "units"],
  momentum: ["units"],
};

export function conventionsFor(slug: string) {
  const keys = byUnit[slug] ?? [];
  return conventions.filter((c) => keys.includes(c.key));
}
