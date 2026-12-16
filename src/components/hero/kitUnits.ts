import type { Kind } from "./labKit";

/**
 * Which unit each piece in the hero's tray comes from, matching what the unit
 * cards draw or time: the ruler (00), the stopwatch that times motion (01), the
 * falling ball (02), the free-body block (03), the puck whirled on a string
 * (04), the pendulum bob (05), the colliding carts (06).
 *
 * Kept apart from labKit so the page can use it without loading three.js.
 */
export type KitEntry = {
  slug: string;
  number: string;
  /** Short name for the cursor tag. */
  short: string;
  kinds: Kind[];
  /** The pieces, as the key under the stage names them. */
  pieces: string;
};

export const KIT: KitEntry[] = [
  { slug: "tools-of-physics", number: "00", short: "Tools", kinds: ["ruler"], pieces: "ruler" },
  { slug: "describing-motion", number: "01", short: "Motion", kinds: ["stopwatch"], pieces: "stopwatch" },
  { slug: "falling-objects", number: "02", short: "Free fall", kinds: ["ball"], pieces: "steel balls" },
  { slug: "newtons-laws", number: "03", short: "Newton", kinds: ["block", "mass"], pieces: "block and masses" },
  { slug: "circular-motion", number: "04", short: "Circular motion", kinds: ["puck"], pieces: "puck on a string" },
  { slug: "work-energy-power", number: "05", short: "Energy", kinds: ["bob", "spring"], pieces: "bobs and springs" },
  { slug: "momentum", number: "06", short: "Momentum", kinds: ["cart"], pieces: "carts" },
];

/** One piece's name, for the tag a tap shows. */
export const PIECE: Record<Kind, string> = {
  cart: "Dynamics cart",
  ruler: "Ruler",
  mass: "Hooked mass",
  bob: "Pendulum bob",
  block: "Friction block",
  ball: "Steel ball",
  spring: "Spring",
  stopwatch: "Stopwatch",
  puck: "Puck on a string",
};

export function unitOfKind(kind: Kind): KitEntry {
  const e = KIT.find((k) => k.kinds.includes(kind));
  if (!e) throw new Error(`kitUnits: no unit for ${kind}`);
  return e;
}

export type Pick = { slug: string; kind: Kind };
/** hover: a resting mouse is over it; tap: touched; click: clicked with a mouse. */
export type PickHow = "hover" | "tap" | "click";
