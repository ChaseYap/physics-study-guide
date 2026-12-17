"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BallCollider,
  CapsuleCollider,
  CuboidCollider,
  CylinderCollider,
  Physics,
  RigidBody,
  RoundCuboidCollider,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from "@react-three/rapier";
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { SHAPES, buildShape, extentOf, type Kind, type Palette, type Tone } from "./labKit";
import { unitOfKind, type Pick, type PickHow } from "./kitUnits";

/* ------------------------------------------------------------------ */
/* Quality tiers. Degrade in order: resolution, then shadows, then     */
/* body count. Recover one step at a time, and only after a calm spell. */
/* ------------------------------------------------------------------ */
const TIERS = [
  { perf: 1, shadows: true, bodies: 1 },
  { perf: 0.8, shadows: true, bodies: 1 },
  { perf: 0.6, shadows: true, bodies: 1 },
  { perf: 0.6, shadows: false, bodies: 1 },
  { perf: 0.6, shadows: false, bodies: 0.5 },
] as const;
const RECOVER_AFTER_MS = 8000;

const DESKTOP_BODIES = 24;
/* Pieces are drawn larger on the wide desktop stage, where the camera sits */
/* further back, so the hooks, wheels and ruler marks still read.          */
const DESKTOP_SIZE = 1.25;
const SETTLE_ASSIST_MS = 7000;
const MOBILE_BODIES = 12;

type Spec = {
  kind: Kind;
  tone: Tone;
  scale: number;
  /** Whole-object scale (DESKTOP_SIZE or 1). */
  size: number;
  /** Bodies with the same key share one geometry. */
  key: string;
  spawn: [number, number, number];
  rot: [number, number, number];
  /** Drops late and toward the front, and stays at every quality tier. */
  featured: boolean;
};

/* The stopwatch (01) and the puck (04) are flat and are their unit's only piece: */
/* like the yellow ones, they land on top, toward the front, and never switch off, */
/* so the key under the stage always has something to point at.                   */
const ON_TOP = new Set<Kind>(["stopwatch", "puck"]);
/* Each falls in its own lane across the front (a fraction of the half-width), */
/* so neither lands on the other or under the rest. The drop is the same every */
/* time, so the lanes were picked by looking: the phone's narrower tray piles  */
/* up in the middle, so its puck goes further right.                           */
const LANES: Record<"wide" | "narrow", Partial<Record<Kind, number>>> = {
  wide: { stopwatch: -0.6, puck: 0.15 },
  narrow: { stopwatch: -0.6, puck: 0.7 },
};

/* The drop order. Phones take the first MOBILE_BODIES, so that slice holds   */
/* one of everything. Marker yellow is kept for the ruler and the main bob,   */
/* as in the unit diagrams.                                                   */
const SEQUENCE: [Kind, Tone, number][] = [
  ["cart", "sheet", 1],
  ["mass", "graphite", 1],
  ["ruler", "marker", 1],
  ["bob", "marker", 1],
  ["block", "sheet", 1],
  ["ball", "ink", 0.3],
  ["spring", "graphite", 1],
  ["stopwatch", "graphite", 1],
  ["cart", "ink", 1],
  ["puck", "ink", 1],
  ["bob", "ink", 1],
  ["mass", "graphite", 1.2],
  ["block", "ink", 1],
  ["ruler", "sheet", 1],
  ["ball", "ink", 0.34],
  ["spring", "graphite", 1],
  ["mass", "graphite", 1],
  ["cart", "sheet", 1],
  ["bob", "ink", 1],
  ["ball", "graphite", 0.28],
  ["mass", "graphite", 0.85],
  ["block", "sheet", 1],
  ["ball", "ink", 0.3],
  ["cart", "ink", 1],
  ["mass", "graphite", 1.2],
  ["spring", "graphite", 1],
  ["bob", "ink", 1],
  ["ball", "ink", 0.24],
];

/* Moving the mouse pushes; resting it on a piece names that piece's unit.     */
/* The pointer counts as resting once it has stayed within MOVE_PX for         */
/* INSPECT_MS. While it rests, the pushing ball sinks under the floor and the  */
/* pull stops, so the piece under it stays put to be read and clicked.        */
const INSPECT_MS = 180;
const MOVE_PX = 6;
/* Per-step velocity factor near a resting pointer (0.85^15 is about 0.09). */
const HOLD_DAMP = 0.85;
/* The pushing ball eases toward the mouse (this share of the gap per step) and */
/* never moves more than PUSH_STEP per step (about 6 units a second), so a fast */
/* flick nudges the pieces instead of flinging them. */
const PUSH_EASE = 0.2;
const PUSH_STEP = 0.1;
/* Outline width in world units (about 3 px on the desktop stage). */
const OUTLINE = 0.045;

type PointerState = {
  active: boolean;
  target: THREE.Vector3;
  /** Pointer position in normalised device coordinates, for picking. */
  ndc: THREE.Vector2;
  /** Where it was when it last moved more than MOVE_PX, and when. */
  anchor: [number, number];
  movedAt: number;
};

/** The mouse is over the stage and has not really moved for INSPECT_MS. */
const resting = (p: PointerState) => p.active && performance.now() - p.movedAt > INSPECT_MS;

declare global {
  interface Window {
    __heroQuality?: { tier: number; at: number; reason: string }[];
  }
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSpecs(n: number, halfW: number, size: number): Spec[] {
  const rand = mulberry32(1609);
  const lane = LANES[halfW < 3 ? "narrow" : "wide"];
  // The marker-yellow pieces drop last, so they land on top of the pile
  // instead of under it; the ON_TOP pieces just before them.
  const picked = SEQUENCE.slice(0, n);
  const rank = ([kind, tone]: (typeof SEQUENCE)[number]) => (tone === "marker" ? 2 : ON_TOP.has(kind) ? 1 : 0);
  const order = [0, 1, 2].flatMap((r) => picked.filter((p) => rank(p) === r));
  return order.map(([kind, tone, scale], i) => {
    const featured = tone === "marker" || ON_TOP.has(kind);
    // Keep the whole object inside the tray whatever its spin, so nothing
    // starts inside a wall and gets thrown out of it.
    const ext = extentOf(kind, scale, size);
    const xr = Math.max(0, halfW - ext - 0.15);
    const zr = Math.max(0, 1.55 - ext);
    return {
      kind,
      tone,
      scale,
      size,
      key: `${kind}-${tone}-${scale}-${size}`,
      // The lowest point starts at 4.4 or higher, above the top of the frame
      // (about 3.3 at the near wall), so the first frames show an empty floor
      // while the still fades.
      spawn: [
        lane[kind] !== undefined ? lane[kind] * xr + (rand() - 0.5) * 0.2 : (rand() * 2 - 1) * xr,
        4.4 + ext + i * 0.36 * size + rand() * 0.3,
        // Yellow pieces fall toward the front, nearer the camera, so the pile
        // doesn't hide them; the ON_TOP ones to the very front.
        ON_TOP.has(kind) ? (0.8 + rand() * 0.2) * zr : featured ? (0.45 + rand() * 0.55) * zr : (rand() * 2 - 1) * zr,
      ],
      rot: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI],
      featured,
    };
  });
}

function readPalette(): Palette {
  const s = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => s.getPropertyValue(name).trim() || fallback;
  return {
    ink: v("--ink", "#13213a"),
    graphite: v("--graphite", "#535c69"),
    sheet: v("--sheet", "#f8f9f5"),
    marker: v("--marker", "#f4d21f"),
  };
}

/* ------------------------------------------------------------------ */

export default function PhysicsScene({
  stageRef,
  mobile,
  dropKey,
  hold,
  onReady,
  onError,
  highlight,
  onPick,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
  mobile: boolean;
  dropKey: number;
  /** Keep the bodies in the air until the still image has faded out. */
  hold: boolean;
  onReady: () => void;
  /** The scene can't continue; the stage goes back to the still. */
  onError: () => void;
  /** Outline every piece of this unit (the key under the stage is hovered). */
  highlight: string | null;
  /** A piece was rested on, tapped or clicked (null: nothing, or nothing any more). */
  onPick: (pick: Pick | null, how: PickHow) => void;
}) {
  const [tier, setTier] = useState(0);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [pointerActive, setPointerActive] = useState(false);
  const [settled, setSettled] = useState(false);
  const lastChange = useRef(0);
  const pointer = useRef<PointerState>({
    active: false,
    target: new THREE.Vector3(0, -20, 0),
    ndc: new THREE.Vector2(2, 2),
    anchor: [0, 0],
    movedAt: 0,
  });
  const palette = useMemo(() => readPalette(), []);

  // Pause when the hero scrolls away or the tab is hidden.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [stageRef]);

  // Pointer presence over the stage (position is handled inside the canvas).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const p = pointer.current;
      p.active = true;
      p.anchor = [e.clientX, e.clientY];
      p.movedAt = performance.now();
      setPointerActive(true);
      setSettled(false);
    };
    const leave = () => {
      pointer.current.active = false;
      setPointerActive(false);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [stageRef]);

  // Drop again: wake everything.
  useEffect(() => {
    // Re-dropping changes the loop mode once; not per-frame state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (dropKey > 0) setSettled(false);
  }, [dropKey]);

  const frameloop = !visible || !tabVisible ? "never" : pointerActive || !settled ? "always" : "demand";

  useEffect(() => {
    const el = stageRef.current;
    if (el) {
      el.dataset.frameloop = frameloop;
      el.dataset.tier = String(tier);
    }
  }, [frameloop, tier, stageRef]);

  const changeTier = (next: (prev: number) => number, reason: string) => {
    setTier((prev) => {
      const clamped = Math.max(0, Math.min(TIERS.length - 1, next(prev)));
      if (prev === clamped) return prev;
      lastChange.current = performance.now();
      (window.__heroQuality ??= []).push({ tier: clamped, at: Math.round(performance.now()), reason });
      return clamped;
    });
  };

  // Device pixel ratio, capped at 2. The Canvas dpr prop follows the tier so that
  // R3F (which re-applies the prop on every render) agrees with AdaptiveDpr.
  const [baseDpr] = useState(() => Math.min(2, Math.max(1, window.devicePixelRatio || 1)));
  const dpr = +(baseDpr * TIERS[tier].perf).toFixed(2);

  const bodyCount = Math.round((mobile ? MOBILE_BODIES : DESKTOP_BODIES) * TIERS[tier].bodies);
  const halfW = mobile ? 2.3 : 4.3;

  return (
    <Canvas
      frameloop={frameloop}
      dpr={dpr}
      shadows="percentage"
      camera={{ position: [0, 6, 12], fov: 28, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      performance={{ min: 0.6, max: 1 }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
      aria-hidden="true"
    >
      {/* Only judge frame rate while frames are actually requested every vsync; */}
      {/* in demand or paused mode the gaps between frames are not slowness.      */}
      {frameloop === "always" && (
      <PerformanceMonitor
        onDecline={() => changeTier((t) => t + 1, "decline")}
        onIncline={() => {
          if (performance.now() - lastChange.current > RECOVER_AFTER_MS) changeTier((t) => t - 1, "incline");
        }}
      />
      )}
      <QualityApplier perf={TIERS[tier].perf} />
      <AdaptiveDpr />
      <AdaptiveEvents />
      <CameraRig halfW={halfW} />
      <FirstFrame onReady={onReady} />

      <hemisphereLight args={["#ffffff", palette.sheet, 1.15]} />
      <directionalLight
        position={[4, 10, 6]}
        intensity={1.7}
        castShadow={TIERS[tier].shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-radius={5}
        shadow-bias={-0.0004}
      />

      <Physics gravity={[0, -12, 0]} timeStep={1 / 60} interpolate paused={frameloop === "never" || hold}>
        <Tray halfW={halfW} />
        <PointerBody pointer={pointer} stageRef={stageRef} halfW={halfW} />
        <Bodies
          count={bodyCount}
          max={mobile ? MOBILE_BODIES : DESKTOP_BODIES}
          size={mobile ? 1 : DESKTOP_SIZE}
          halfW={halfW}
          palette={palette}
          pointer={pointer}
          pointerActive={pointerActive}
          stageRef={stageRef}
          dropKey={dropKey}
          highlight={highlight}
          onPick={onPick}
          onSettled={() => setSettled(true)}
          onError={onError}
        />
      </Physics>

      <ShadowFloor hold={hold} />
    </Canvas>
  );
}

/* Push the tier's resolution scale into R3F's performance state, which  */
/* AdaptiveDpr turns into the device pixel ratio (capped at 2).          */
function QualityApplier({ perf }: { perf: number }) {
  const set = useThree((s) => s.set);
  useEffect(() => {
    set((state) => ({ performance: { ...state.performance, current: perf } }));
  }, [perf, set]);
  return null;
}

/* The floor's shadows start at nothing and come in as the bodies fall. The   */
/* bodies are held above the frame while the still fades out, and their       */
/* shadows would otherwise land on the floor first, so a half-faded frame     */
/* showed the old pile with loose shadows on top of it. Now the live floor is */
/* blank until the drop begins, and the swap reads as one clean dissolve.     */
const FLOOR_SHADOW = 0.16;
function ShadowFloor({ hold }: { hold: boolean }) {
  const material = useRef<THREE.ShadowMaterial>(null);
  const releasedAt = useRef<number | null>(null);
  useFrame((state) => {
    const m = material.current;
    if (!m || releasedAt.current === -1) return;
    if (hold) return;
    if (releasedAt.current === null) releasedAt.current = state.clock.elapsedTime;
    const k = THREE.MathUtils.smoothstep(state.clock.elapsedTime - releasedAt.current, 0.15, 0.6);
    m.opacity = FLOOR_SHADOW * k;
    if (k >= 1) releasedAt.current = -1;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <shadowMaterial ref={material} opacity={0} />
    </mesh>
  );
}

function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame((state) => {
    if (done.current) return;
    done.current = true;
    // Compile every material now, while the still covers the stage. The bodies
    // start above the frame, so three would otherwise compile their shaders the
    // moment they fall into view, and a slow phone would stall mid-drop.
    state.gl.compile(state.scene, state.camera);
    requestAnimationFrame(onReady);
  });
  return null;
}

/* Frame the tray whatever the stage's shape. */
function CameraRig({ halfW }: { halfW: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const t = Math.tan(hfov / 2);
    // Fit the tray at its centre line, and also at its front corners, which sit
    // about 1.5 units nearer the camera and so look wider. The 0.25 margin there
    // keeps a long piece (the ruler) in frame when it slides into a front corner.
    const dist = Math.max((halfW + 0.45) / t, (halfW + 0.25) / t + 1.5, 7.5);
    const dir = new THREE.Vector3(0, 0.66, 1).normalize();
    camera.position.copy(dir.multiplyScalar(dist));
    camera.lookAt(0, 0.05, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, halfW, invalidate]);
  return null;
}

/* Floor and invisible walls. */
function Tray({ halfW }: { halfW: number }) {
  const depth = 1.7;
  return (
    <RigidBody type="fixed" colliders={false} friction={0.8}>
      <CuboidCollider args={[20, 0.5, 20]} position={[0, -0.5, 0]} />
      <CuboidCollider args={[0.25, 6, depth + 0.5]} position={[-halfW - 0.25, 6, 0]} />
      <CuboidCollider args={[0.25, 6, depth + 0.5]} position={[halfW + 0.25, 6, 0]} />
      <CuboidCollider args={[halfW + 0.5, 6, 0.25]} position={[0, 6, -depth - 0.25]} />
      <CuboidCollider args={[halfW + 0.5, 6, 0.25]} position={[0, 6, depth + 0.25]} />
    </RigidBody>
  );
}

/* A kinematic ball that follows the pointer across the floor and shoves. */
function PointerBody({
  pointer,
  stageRef,
  halfW,
}: {
  pointer: RefObject<PointerState>;
  stageRef: RefObject<HTMLDivElement | null>;
  halfW: number;
}) {
  const body = useRef<RapierRigidBody>(null);
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const pos = useRef(new THREE.Vector3(0, -20, 0));
  const park = useRef(new THREE.Vector3());
  const step = useRef(new THREE.Vector3());

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55);
    const ndc = new THREE.Vector2();
    const hit = new THREE.Vector3();
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const p = pointer.current;
      const rect = gl.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      p.ndc.copy(ndc);
      if (Math.hypot(e.clientX - p.anchor[0], e.clientY - p.anchor[1]) > MOVE_PX) {
        p.anchor = [e.clientX, e.clientY];
        p.movedAt = performance.now();
      }
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) {
        hit.x = THREE.MathUtils.clamp(hit.x, -halfW, halfW);
        hit.z = THREE.MathUtils.clamp(hit.z, -1.6, 1.6);
        pointer.current.target.copy(hit);
      }
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    return () => el.removeEventListener("pointermove", onMove);
  }, [stageRef, camera, gl, pointer, halfW]);

  useBeforePhysicsStep(() => {
    const b = body.current;
    if (!b) return;
    const p = pointer.current;
    if (p.active && !resting(p)) {
      if (pos.current.y < -5) pos.current.copy(p.target);
      step.current.subVectors(p.target, pos.current).multiplyScalar(PUSH_EASE);
      if (step.current.length() > PUSH_STEP) step.current.setLength(PUSH_STEP);
      pos.current.add(step.current);
    } else if (p.active) {
      // Resting: sink below the floor where it is, and rise again from there
      // when the pointer moves on.
      park.current.set(pos.current.x, -1.2, pos.current.z);
      pos.current.lerp(park.current, 0.35);
    } else {
      pos.current.set(0, -20, 0);
    }
    b.setNextKinematicTranslation(pos.current);
  });

  return (
    <RigidBody ref={body} type="kinematicPosition" colliders={false} position={[0, -20, 0]}>
      <BallCollider args={[0.5]} />
    </RigidBody>
  );
}

/* The falling pieces. */
function Bodies({
  count,
  max,
  size,
  halfW,
  palette,
  pointer,
  pointerActive,
  stageRef,
  dropKey,
  highlight,
  onPick,
  onSettled,
  onError,
}: {
  count: number;
  max: number;
  size: number;
  halfW: number;
  palette: Palette;
  pointer: RefObject<PointerState>;
  pointerActive: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  dropKey: number;
  highlight: string | null;
  onPick: (pick: Pick | null, how: PickHow) => void;
  onSettled: () => void;
  onError: () => void;
}) {
  // Built once for the device's full set. A lower quality tier switches pieces
  // off rather than removing them: taking bodies out of a running Rapier world
  // here made its WebAssembly panic, which then failed on every frame. The
  // list never changes, so a body never changes shape mid-scene, and the
  // featured pieces (yellow, stopwatch, puck) always stay.
  const specs = useMemo(() => makeSpecs(max, halfW, size), [max, halfW, size]);
  const featured = specs.filter((s) => s.featured).length;
  const keep = count - featured;
  const shown = (s: Spec, i: number) => s.featured || i < keep;
  const refs = useRef<(RapierRigidBody | null)[]>([]);
  // One matte material for everything; colour comes from the geometry.
  const material = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 }), []);
  const geometries = useMemo(() => {
    const map = new Map<string, THREE.BufferGeometry>();
    for (const s of specs) if (!map.has(s.key)) map.set(s.key, buildShape(s.kind, s.tone, s.scale, palette, s.size));
    return map;
  }, [specs, palette]);
  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);
  useEffect(() => () => material.dispose(), [material]);
  const frame = useRef(0);
  const reported = useRef(false);
  // Time of the last drop or push, for the settle assist below.
  const stirredAt = useRef(0);

  /* Naming pieces: a marker-yellow outline (the back faces, pushed out along  */
  /* their normals) on the piece under a resting mouse or a tap, or on every   */
  /* piece of the unit hovered in the key.                                     */
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  // The phone frame shows the pile smaller, so its outline is drawn thicker to read at about the same 2-3 px.
  const outlineWidth = halfW < 3 ? OUTLINE * 1.6 : OUTLINE;
  const outlineMaterial = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: palette.marker, side: THREE.BackSide });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n  transformed += normalize(normal) * ${outlineWidth.toFixed(3)};`,
      );
    };
    // Different widths compile to different programs.
    m.customProgramCacheKey = () => `outline-${outlineWidth}`;
    return m;
  }, [palette, outlineWidth]);
  useEffect(() => () => outlineMaterial.dispose(), [outlineMaterial]);
  // Compile it now, with the rest, so the first outline doesn't stall a frame.
  useEffect(() => {
    const first = geometries.values().next().value;
    if (!first) return;
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(first, outlineMaterial));
    gl.compile(s, camera);
  }, [gl, camera, geometries, outlineMaterial]);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const outlineRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hovered = useRef(-1);
  const tapped = useRef(-1);
  const [ray] = useState(() => new THREE.Raycaster());
  // Read inside handlers and the frame loop, which outlive a render.
  const live = useRef({ keep, highlight, onPick });
  useEffect(() => {
    live.current = { keep, highlight, onPick };
  });

  const isShown = (i: number) => specs[i].featured || i < live.current.keep;
  const pickAt = (ndc: THREE.Vector2) => {
    ray.setFromCamera(ndc, camera);
    const list: THREE.Object3D[] = [];
    meshRefs.current.forEach((m, i) => {
      if (m && isShown(i)) list.push(m);
    });
    const hit = ray.intersectObjects(list, false)[0];
    return hit ? meshRefs.current.indexOf(hit.object as THREE.Mesh) : -1;
  };
  const pickOf = (i: number): Pick | null => (i < 0 ? null : { slug: unitOfKind(specs[i].kind).slug, kind: specs[i].kind });
  const applyOutlines = () => {
    const hl = live.current.highlight;
    outlineRefs.current.forEach((o, i) => {
      if (!o) return;
      o.visible =
        isShown(i) && (i === hovered.current || i === tapped.current || (hl !== null && unitOfKind(specs[i].kind).slug === hl));
    });
    invalidate();
  };

  useEffect(() => {
    applyOutlines();
    // applyOutlines reads the latest values through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlight, keep]);

  // The mouse left the stage: nothing is under it any more.
  useEffect(() => {
    if (pointerActive || hovered.current < 0) return;
    hovered.current = -1;
    applyOutlines();
    live.current.onPick(null, "hover");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointerActive]);

  // A click opens the piece's unit; a tap names it first (there is no hover
  // on touch), and a tap on the floor clears that.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ndc = new THREE.Vector2();
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a, button")) return;
      const rect = gl.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      const i = pickAt(ndc);
      const type = (e as PointerEvent).pointerType;
      const touch = type ? type === "touch" : window.matchMedia("(hover: none)").matches;
      if (touch) {
        tapped.current = i;
        applyOutlines();
        live.current.onPick(pickOf(i), "tap");
      } else {
        const named = resting(pointer.current) && hovered.current >= 0 ? hovered.current : i;
        if (named >= 0) live.current.onPick(pickOf(named), "click");
      }
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
    // pickAt, pickOf and applyOutlines read the latest values through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageRef, gl, camera]);

  // Gentle pull toward the pointer, applied per fixed physics step. While the
  // pointer rests there is no pull, and anything near it that was just shoved
  // (a ball can roll on for seconds) is slowed to a stop within about 0.25 s,
  // so the piece being read holds still and a click lands on it.
  useBeforePhysicsStep(() => {
    const p = pointer.current;
    if (!p.active) return;
    const still = resting(p);
    for (let i = 0; i < specs.length; i++) {
      const b = refs.current[i];
      if (!b || !b.isEnabled()) continue;
      const t = b.translation();
      const dx = p.target.x - t.x;
      const dz = p.target.z - t.z;
      const d = Math.hypot(dx, dz);
      if (still) {
        if (d < 2.2 && !b.isSleeping()) {
          const v = b.linvel();
          const w = b.angvel();
          b.setLinvel({ x: v.x * HOLD_DAMP, y: v.y, z: v.z * HOLD_DAMP }, false);
          b.setAngvel({ x: w.x * HOLD_DAMP, y: w.y * HOLD_DAMP, z: w.z * HOLD_DAMP }, false);
        }
        continue;
      }
      if (d < 0.7 || d > 3.2) continue;
      const k = 0.012 * b.mass() * (1 - d / 3.2);
      b.applyImpulse({ x: (dx / d) * k, y: 0, z: (dz / d) * k }, true);
    }
  });

  // One rest check: settle assist, then report when everything sleeps.
  const checkRest = () => {
    const now = performance.now();
    if (stirredAt.current === 0) stirredAt.current = now;
    if (pointer.current.active) {
      stirredAt.current = now;
      reported.current = false;
      return;
    }
    // Settle assist: well after a drop or push, anything still only creeping
    // (a piece leaning on another can slide by hair-widths for ever) is put to
    // sleep, so the scene always comes to rest and stops drawing frames.
    if (now - stirredAt.current > SETTLE_ASSIST_MS) {
      for (let i = 0; i < specs.length; i++) {
        const b = refs.current[i];
        if (!b || !b.isEnabled() || b.isSleeping()) continue;
        const v = b.linvel();
        const w = b.angvel();
        if (Math.hypot(v.x, v.y, v.z) < 0.25 && Math.hypot(w.x, w.y, w.z) < 0.6) b.sleep();
      }
    }
    let asleep = true;
    for (let i = 0; i < specs.length; i++) {
      const b = refs.current[i];
      if (b && b.isEnabled() && !b.isSleeping()) {
        asleep = false;
        break;
      }
    }
    if (asleep && !reported.current) {
      reported.current = true;
      onSettled();
    } else if (!asleep) {
      reported.current = false;
    }
  };

  // Report once everything has gone to sleep, so the loop can idle. If the
  // physics engine has failed, every call into it throws: hand over to the
  // still instead of erroring on every frame.
  useFrame(() => {
    frame.current++;
    // Resting mouse: name what is under it (every other frame is plenty). What
    // it named stays named until the mouse moves on, even if the piece tips or
    // settles a little under it; a click then opens what the tag says.
    const p = pointer.current;
    const rest = resting(p);
    const held = rest && hovered.current >= 0 && isShown(hovered.current);
    if (p.active && !held && frame.current % 2 === 0) {
      const i = rest ? pickAt(p.ndc) : -1;
      if (i !== hovered.current) {
        hovered.current = i;
        applyOutlines();
        live.current.onPick(pickOf(i), "hover");
      }
    }
    if (frame.current % 15 !== 0) return;
    try {
      checkRest();
    } catch {
      onError();
    }
  });

  // Switch pieces off and on with the quality tier. One coming back drops in
  // from its spawn point above the frame.
  useEffect(() => {
    refs.current.forEach((b, i) => {
      if (!b) return;
      const on = specs[i].featured || i < keep;
      if (b.isEnabled() === on) return;
      if (on) {
        const s = specs[i];
        b.setTranslation({ x: s.spawn[0], y: s.spawn[1], z: s.spawn[2] }, true);
        b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
      b.setEnabled(on);
    });
  }, [keep, specs]);

  // Drop again.
  useEffect(() => {
    if (dropKey === 0) return;
    reported.current = false;
    stirredAt.current = performance.now();
    if (tapped.current >= 0) {
      tapped.current = -1;
      applyOutlines();
    }
    refs.current.forEach((b, i) => {
      if (!b || !b.isEnabled()) return;
      const s = specs[i];
      b.setTranslation({ x: s.spawn[0], y: s.spawn[1], z: s.spawn[2] }, true);
      b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.setAngvel({ x: (Math.random() - 0.5) * 2, y: 0, z: (Math.random() - 0.5) * 2 }, true);
    });
    // applyOutlines reads the latest values through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropKey, specs]);

  return (
    <>
      {specs.map((s, i) => (
        <RigidBody
          key={i}
          ref={(b) => {
            refs.current[i] = b;
          }}
          colliders={false}
          position={s.spawn}
          rotation={s.rot}
          // Weighty: drag and spin die away quickly and landings barely bounce.
          linearDamping={0.6}
          angularDamping={0.9}
          friction={0.7}
          restitution={0.12}
          // The ruler is 5 cm thick; stop it passing through things at speed.
          ccd={s.kind === "ruler" || s.kind === "puck"}
          canSleep
        >
          <ShapeColliders spec={s} />
          <mesh
            ref={(m) => {
              meshRefs.current[i] = m;
            }}
            geometry={geometries.get(s.key)}
            material={material}
            visible={shown(s, i)}
            castShadow
            receiveShadow
          />
          <mesh
            ref={(m) => {
              outlineRefs.current[i] = m;
            }}
            geometry={geometries.get(s.key)}
            material={outlineMaterial}
            visible={false}
          />
        </RigidBody>
      ))}
    </>
  );
}

/* Colliders matched to each object's mesh (dimensions from labKit's SHAPES).  */
/* Hooks and eyes are thin boxes, not balls, so a mass or bob lying on its    */
/* side rests on the metal and does not float above the floor.                */
function ShapeColliders({ spec }: { spec: Spec }) {
  const k = spec.size;
  switch (spec.kind) {
    case "cart": {
      const c = SHAPES.cart;
      return (
        <>
          <RoundCuboidCollider
            args={[(c.hx - 0.06) * k, (c.hy - 0.06) * k, (c.hz - 0.06) * k, 0.06 * k]}
            position={[0, c.bodyY * k, 0]}
          />
          {[-1, 1].flatMap((sx) =>
            [-1, 1].map((sz) => (
              <CylinderCollider
                key={`${sx}${sz}`}
                args={[0.035 * k, c.wheelR * k]}
                position={[sx * c.wheelX * k, c.wheelY * k, sz * c.wheelZ * k]}
                rotation={[Math.PI / 2, 0, 0]}
              />
            )),
          )}
        </>
      );
    }
    case "ruler": {
      const r = SHAPES.ruler;
      return <CuboidCollider args={[r.hx * k, r.hy * k, r.hz * k]} />;
    }
    case "mass": {
      const m = SHAPES.mass;
      const q = spec.scale * k;
      return (
        <>
          <CylinderCollider args={[m.hh * q, m.r * q]} />
          <CuboidCollider args={[(m.hookR + 0.02) * q, (m.hookR + 0.02) * q, 0.022 * q]} position={[0, m.hookY * q, 0]} />
        </>
      );
    }
    case "bob": {
      const o = SHAPES.bob;
      return (
        <>
          <BallCollider args={[o.r * k]} />
          <CuboidCollider args={[0.064 * k, 0.064 * k, 0.016 * k]} position={[0, o.eyeY * k, 0]} />
        </>
      );
    }
    case "block": {
      const b = SHAPES.block;
      return (
        <>
          <RoundCuboidCollider args={[(b.hx - 0.04) * k, (b.hy - 0.04) * k, (b.hz - 0.04) * k, 0.04 * k]} />
          <CuboidCollider args={[0.064 * k, 0.064 * k, 0.016 * k]} position={[b.eyeX * k, 0, 0]} />
        </>
      );
    }
    case "ball":
      return <BallCollider args={[spec.scale * k]} />;
    case "stopwatch": {
      const w = SHAPES.stopwatch;
      return (
        <>
          <CylinderCollider args={[w.hd * k, w.r * k]} rotation={[Math.PI / 2, 0, 0]} />
          <CuboidCollider args={[0.09 * k, 0.125 * k, 0.025 * k]} position={[0, 0.395 * k, 0]} />
        </>
      );
    }
    case "puck": {
      const p = SHAPES.puck;
      return (
        <>
          <CylinderCollider args={[p.hh * k, p.r * k]} position={[p.cx * k, 0, 0]} />
          <CuboidCollider args={[((p.cordX1 - p.cordX0) / 2) * k, 0.02 * k, 0.02 * k]} position={[((p.cordX0 + p.cordX1) / 2) * k, 0, 0]} />
          <CuboidCollider args={[(p.ringR + 0.02) * k, 0.02 * k, (p.ringR + 0.02) * k]} position={[(p.cordX1 + p.ringR) * k, 0, 0]} />
        </>
      );
    }
    case "spring": {
      // Rounded ends: a coil spring can't stand on end in the pile (a flat
      // cylinder there leaned and crept for ever), so it tips over and lies down.
      const p = SHAPES.spring;
      const r = (p.r + p.wire) * k;
      return <CapsuleCollider args={[(p.hl + p.wire) * k - r, r]} rotation={[0, 0, Math.PI / 2]} />;
    }
  }
}
