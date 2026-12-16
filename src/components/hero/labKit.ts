import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * The hero's objects: the kit the unit diagrams draw, one or more per unit. A
 * ruler (unit 00), a stopwatch (01), steel balls (02), a friction block and
 * hooked masses (03), a puck on a string (04), pendulum bobs and springs (05),
 * dynamics carts (06).
 *
 * Each object is one merged geometry with its colours baked into vertex colours,
 * so it draws in one call with one shared matte material, however many parts it
 * has. Shapes are built in the body's own frame; the colliders in
 * PhysicsScene use the same frame and dimensions (see SHAPES).
 */

export type Palette = { ink: string; graphite: string; sheet: string; marker: string };
export type Tone = keyof Palette;

export type Kind = "cart" | "ruler" | "mass" | "bob" | "block" | "ball" | "spring" | "stopwatch" | "puck";

/** Dimensions shared by the meshes and the colliders. */
export const SHAPES = {
  cart: { hx: 0.575, hy: 0.15, hz: 0.3, bodyY: 0.07, wheelR: 0.13, wheelX: 0.38, wheelY: -0.08, wheelZ: 0.335 },
  ruler: { hx: 1.1, hy: 0.025, hz: 0.17 },
  mass: { r: 0.24, hh: 0.17, hookY: 0.33, hookR: 0.075 },
  bob: { r: 0.28, eyeY: 0.4 },
  block: { hx: 0.475, hy: 0.21, hz: 0.275, eyeX: 0.585 },
  spring: { r: 0.15, wire: 0.024, hl: 0.43 },
  /** Case axis along z (faces front and back); crown and bow on +y. */
  stopwatch: { r: 0.27, hd: 0.06, ringY: 0.43, ringR: 0.07 },
  /** Puck axis along y, centred at cx; the string runs out along +x to a finger loop. */
  puck: { r: 0.25, hh: 0.055, cx: -0.3, cordX0: 0, cordX1: 0.53, ringR: 0.075 },
} as const;

/** Half the longest dimension, used to keep spawn points clear of the walls. */
export function extentOf(kind: Kind, scale: number, size = 1) {
  return baseExtent(kind, scale) * size;
}
function baseExtent(kind: Kind, scale: number) {
  switch (kind) {
    case "cart":
      return 0.65;
    case "ruler":
      return 1.12;
    case "mass":
      return 0.36 * scale;
    case "bob":
      return 0.4;
    case "block":
      return 0.64;
    case "ball":
      return scale;
    case "spring":
      return 0.45;
    case "stopwatch":
      return 0.53;
    case "puck":
      return 0.7;
  }
}

const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(1, 1, 1),
  );

/* One part: non-indexed, no uv, moved into place, painted one colour. */
function part(g: THREE.BufferGeometry, color: THREE.Color, m?: THREE.Matrix4) {
  const p = g.index ? g.toNonIndexed() : g;
  if (p !== g) g.dispose();
  p.deleteAttribute("uv");
  if (m) p.applyMatrix4(m);
  const n = p.attributes.position.count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    c[i * 3] = color.r;
    c[i * 3 + 1] = color.g;
    c[i * 3 + 2] = color.b;
  }
  p.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return p;
}

function merge(parts: THREE.BufferGeometry[]) {
  const g = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  if (!g) throw new Error("labKit: parts did not merge");
  g.computeBoundingSphere();
  return g;
}

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(
    private radius: number,
    private halfLength: number,
    private turns: number,
  ) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return target.set(-this.halfLength + t * this.halfLength * 2, this.radius * Math.cos(a), this.radius * Math.sin(a));
  }
}

/** `size` scales the whole object (the desktop stage uses larger pieces). */
export function buildShape(kind: Kind, tone: Tone, scale: number, palette: Palette, size = 1): THREE.BufferGeometry {
  const g = buildBase(kind, tone, scale, palette);
  if (size !== 1) {
    g.scale(size, size, size);
    g.computeBoundingSphere();
  }
  return g;
}

function buildBase(kind: Kind, tone: Tone, scale: number, palette: Palette): THREE.BufferGeometry {
  const col = (t: Tone) => new THREE.Color(palette[t]);
  const ink = col("ink");
  const graphite = col("graphite");
  const sheet = col("sheet");
  const body = col(tone);

  switch (kind) {
    case "cart": {
      const s = SHAPES.cart;
      const wheel = tone === "ink" ? graphite : ink;
      const parts = [part(new RoundedBoxGeometry(s.hx * 2, s.hy * 2, s.hz * 2, 2, 0.06), body, at(0, s.bodyY, 0))];
      for (const x of [-s.wheelX, s.wheelX]) {
        for (const z of [-s.wheelZ, s.wheelZ]) {
          parts.push(part(new THREE.CylinderGeometry(s.wheelR, s.wheelR, 0.07, 22), wheel, at(x, s.wheelY, z, Math.PI / 2)));
          // Light hub, as in the momentum diagram's wheels.
          parts.push(part(new THREE.CylinderGeometry(0.045, 0.045, 0.076, 12), sheet, at(x, s.wheelY, z, Math.PI / 2)));
        }
      }
      // Spring plunger on the front end.
      parts.push(part(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10), graphite, at(s.hx + 0.06, s.bodyY, 0, 0, 0, Math.PI / 2)));
      return merge(parts);
    }
    case "ruler": {
      const s = SHAPES.ruler;
      const parts = [part(new RoundedBoxGeometry(s.hx * 2, s.hy * 2, s.hz * 2, 1, 0.012), body, at())];
      // Centimetre marks (long every 10, middle every 5) along both edges of both
      // faces, so they show whichever way up the ruler lands.
      for (const face of [1, -1]) {
        for (const edge of [1, -1]) {
          for (let i = 0; i <= 20; i++) {
            const len = i % 10 === 0 ? 0.13 : i % 5 === 0 ? 0.095 : 0.06;
            const m = at(-1 + i * 0.1, face * (s.hy + 0.002), edge * (s.hz - 0.02 - len / 2));
            parts.push(part(new THREE.BoxGeometry(0.014, 0.006, len), ink, m));
          }
        }
      }
      return merge(parts);
    }
    case "mass": {
      const s = SHAPES.mass;
      const parts = [
        part(new THREE.CylinderGeometry(s.r, s.r, s.hh * 2, 30), body, at()),
        // A cut groove a little below the top, like a slotted lab weight.
        part(new THREE.CylinderGeometry(s.r + 0.004, s.r + 0.004, 0.018, 30), ink, at(0, s.hh - 0.07)),
        part(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 14), body, at(0, s.hh + 0.05)),
        part(new THREE.TorusGeometry(s.hookR, 0.02, 8, 20), ink, at(0, s.hookY)),
      ];
      const g = merge(parts);
      if (scale !== 1) g.scale(scale, scale, scale);
      return g;
    }
    case "bob": {
      const s = SHAPES.bob;
      return merge([
        part(new THREE.SphereGeometry(s.r, 28, 20), body, at()),
        part(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10), graphite, at(0, s.r + 0.03)),
        part(new THREE.TorusGeometry(0.05, 0.014, 8, 16), graphite, at(0, s.eyeY)),
      ]);
    }
    case "block": {
      const s = SHAPES.block;
      return merge([
        part(new RoundedBoxGeometry(s.hx * 2, s.hy * 2, s.hz * 2, 2, 0.04), body, at()),
        // Eye hook on one end, for the spring scale that pulls it.
        part(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 8), graphite, at(s.hx + 0.03, 0, 0, 0, 0, Math.PI / 2)),
        part(new THREE.TorusGeometry(0.05, 0.013, 8, 16), graphite, at(s.eyeX, 0, 0)),
      ]);
    }
    case "ball":
      return merge([part(new THREE.SphereGeometry(scale, 28, 20), body, at())]);
    case "stopwatch": {
      const s = SHAPES.stopwatch;
      const trim = tone === "ink" ? graphite : ink;
      const parts = [part(new THREE.CylinderGeometry(s.r, s.r, s.hd * 2, 36), body, at(0, 0, 0, Math.PI / 2))];
      // A dial on both faces, so it reads as a stopwatch whichever way it lands.
      for (const side of [1, -1]) {
        const z = side * (s.hd + 0.002);
        parts.push(part(new THREE.CylinderGeometry(s.r - 0.04, s.r - 0.04, 0.004, 36), sheet, at(0, 0, z, Math.PI / 2)));
        parts.push(part(new THREE.TorusGeometry(s.r - 0.035, 0.016, 8, 36), trim, at(0, 0, z)));
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const len = k % 3 === 0 ? 0.06 : 0.035;
          const rr = s.r - 0.065 - len / 2;
          parts.push(part(new THREE.BoxGeometry(0.014, len, 0.004), ink, at(Math.sin(a) * rr, Math.cos(a) * rr, z + side * 0.002, 0, 0, -a)));
        }
        // One hand, stopped at about 10 s past the minute.
        const h = (55 * Math.PI) / 180;
        parts.push(part(new THREE.BoxGeometry(0.018, 0.15, 0.004), ink, at(Math.sin(h) * 0.07, Math.cos(h) * 0.07, z + side * 0.004, 0, 0, -h)));
        parts.push(part(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 12), ink, at(0, 0, z, Math.PI / 2)));
      }
      // Crown, start button and bow on top; the reset button at the side.
      parts.push(part(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 14), trim, at(0, s.r + 0.03, 0)));
      parts.push(part(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), graphite, at(0, s.r + 0.08, 0)));
      parts.push(part(new THREE.TorusGeometry(s.ringR, 0.018, 8, 20), graphite, at(0, s.ringY, 0)));
      const b = Math.PI / 4;
      parts.push(part(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 10), graphite, at(Math.sin(b) * (s.r + 0.02), Math.cos(b) * (s.r + 0.02), 0, 0, 0, -b)));
      return merge(parts);
    }
    case "puck": {
      const s = SHAPES.puck;
      return merge([
        part(new THREE.CylinderGeometry(s.r, s.r, s.hh * 2, 32), body, at(s.cx)),
        // The string: tied to an eye on the rim, out to a loop for a finger.
        part(new THREE.TorusGeometry(0.035, 0.012, 8, 14), ink, at(s.cx + s.r + 0.02, 0, 0, Math.PI / 2)),
        part(new THREE.CylinderGeometry(0.013, 0.013, s.cordX1 - s.cordX0, 8), ink, at((s.cordX0 + s.cordX1) / 2, 0, 0, 0, 0, Math.PI / 2)),
        part(new THREE.TorusGeometry(s.ringR, 0.018, 8, 20), ink, at(s.cordX1 + s.ringR, 0, 0, Math.PI / 2)),
      ]);
    }
    case "spring": {
      const s = SHAPES.spring;
      return merge([
        part(new THREE.TubeGeometry(new Helix(s.r, s.hl, 8), 176, s.wire, 6, false), body, at()),
        // Flat end loops.
        part(new THREE.TorusGeometry(s.r, s.wire, 6, 24), body, at(-s.hl, 0, 0, 0, Math.PI / 2)),
        part(new THREE.TorusGeometry(s.r, s.wire, 6, 24), body, at(s.hl, 0, 0, 0, Math.PI / 2)),
      ]);
    }
  }
}
