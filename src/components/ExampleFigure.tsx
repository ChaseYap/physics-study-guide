import type { JSX } from "react";
import { Arrow, faint, ink, marker } from "./UnitFigure";

/**
 * A small setup drawing for a worked example, in the unit diagrams' line style.
 * It shows the givens and never the answer. The quantity to find is marked in
 * highlighter yellow, the same yellow that marks answers in the solution.
 * Examples that are pure arithmetic (unit 00's notation, two of its
 * conversions, rounding) have no drawing: a picture would only decorate them.
 * The final review's mixed problems use the same parts, keyed "mixed-…".
 */

const r1 = (v: number) => Math.round(v * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;
const polar = (cx: number, cy: number, r: number, deg: number) => [r1(cx + r * Math.cos(rad(deg))), r1(cy + r * Math.sin(rad(deg)))] as const;

/** Arc from angle a0 to a1 in degrees, screen coordinates (y down). */
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
}

/** "v_i = 10 m/s^2" with real subscripts and superscripts; _{…} and ^{…} for longer ones. */
const SCRIPT = /(_\{[^}]*\}|_[A-Za-z0-9]+|\^\{[^}]*\}|\^[0-9]+)/;
function pieces(t: string) {
  return t
    .split(SCRIPT)
    .filter(Boolean)
    .map((p) => {
      if (p[0] !== "_" && p[0] !== "^") return { text: p, shift: null };
      const body = p[1] === "{" ? p.slice(2, -1) : p.slice(1);
      return { text: body, shift: p[0] === "_" ? ("sub" as const) : ("super" as const) };
    });
}

/** A label. `hi` puts a highlighter mark behind it, for an unknown with no line of its own. */
function Tx({ x, y, t, anchor = "start", muted = false, hi = false, size = 12 }: { x: number; y: number; t: string; anchor?: "start" | "middle" | "end"; muted?: boolean; hi?: boolean; size?: number }) {
  const ps = pieces(t);
  const w = ps.reduce((n, p) => n + p.text.length * size * 0.56 * (p.shift ? 0.72 : 1), 0);
  const left = anchor === "start" ? x : anchor === "middle" ? x - w / 2 : x - w;
  // Classes for colour, weight, anchor and scripts (globals.css, "Drawing type"); 12 is the drawing's own size.
  const cls = (muted ? "lm" : "lb") + (anchor === "middle" ? " tm" : anchor === "end" ? " te" : "");
  return (
    <>
      {hi && <rect x={r1(left - 4)} y={y - size + 1} width={r1(w + 8)} height={size + 5} rx={3} style={marker} />}
      <text x={x} y={y} className={cls} fontSize={size === 12 ? undefined : size}>
        {ps.map((p, i) => (p.shift ? <tspan key={i} className={p.shift === "sub" ? "sb" : "sp"}>{p.text}</tspan> : p.text))}
      </text>
    </>
  );
}

function Ground({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  let hatch = "";
  for (let x = x1 + 8; x <= x2; x += 12) hatch += `M${x} ${y + 1}l-6 6`;
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} {...ink} strokeWidth={1.4} />
      <path d={hatch} stroke="var(--rule-strong)" strokeWidth={1} />
    </g>
  );
}

/** A measured length: a line with end ticks and its label. `hi` marks it as the unknown. */
function Dim({ x1, y1, x2, y2, t, hi = false, tx, ty, anchor = "middle" }: { x1: number; y1: number; x2: number; y2: number; t: string; hi?: boolean; tx?: number; ty?: number; anchor?: "start" | "middle" | "end" }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const nx = r1(-Math.sin(a) * 5);
  const ny = r1(Math.cos(a) * 5);
  const line = { stroke: "var(--ink)", strokeWidth: 1.1 };
  return (
    <g>
      {hi && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--marker)" strokeWidth={8} strokeLinecap="round" />}
      <line x1={x1} y1={y1} x2={x2} y2={y2} {...line} />
      <line x1={x1 - nx} y1={y1 - ny} x2={x1 + nx} y2={y1 + ny} {...line} />
      <line x1={x2 - nx} y1={y2 - ny} x2={x2 + nx} y2={y2 + ny} {...line} />
      <Tx x={tx ?? r1((x1 + x2) / 2)} y={ty ?? r1((y1 + y2) / 2 - 8)} t={t} anchor={anchor} muted={!hi} />
    </g>
  );
}

function Box({ x, y, w, h, t, dashed = false }: { x: number; y: number; w: number; h: number; t?: string; dashed?: boolean }) {
  return (
    <g opacity={dashed ? 0.5 : 1}>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} strokeDasharray={dashed ? "4 4" : undefined} />
      {t && <Tx x={x + w / 2} y={y + h / 2 + 4} t={t} anchor="middle" size={11} />}
    </g>
  );
}

/** A car seen from the side, facing right, wheels on the line y. */
function Car({ x, y, w = 60, ghost = false }: { x: number; y: number; w?: number; ghost?: boolean }) {
  const wr = r1(w * 0.11);
  const by = r1(y - wr);
  const X = (f: number) => r1(x + w * f);
  const body = `M${x} ${by - 2} L${x} ${by - 14} Q${x} ${by - 18} ${x + 4} ${by - 18} L${X(0.24)} ${by - 18} L${X(0.36)} ${by - 30} L${X(0.68)} ${by - 30} L${X(0.8)} ${by - 18} L${x + w - 4} ${by - 18} Q${x + w} ${by - 18} ${x + w} ${by - 14} L${x + w} ${by - 2} Z`;
  const wheel = { fill: "var(--sheet)", stroke: "var(--ink)", strokeWidth: 1.5 };
  return (
    <g opacity={ghost ? 0.4 : 1}>
      <path d={body} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={X(0.24)} cy={by} r={wr} {...wheel} />
      <circle cx={X(0.76)} cy={by} r={wr} {...wheel} />
    </g>
  );
}

function Bike({ x, y, ghost = false }: { x: number; y: number; ghost?: boolean }) {
  const wy = y - 9;
  return (
    <g opacity={ghost ? 0.4 : 1} {...ink} strokeWidth={1.4}>
      <circle cx={x} cy={wy} r={9} fill="var(--sheet)" />
      <circle cx={x + 32} cy={wy} r={9} fill="var(--sheet)" />
      <path d={`M${x} ${wy} L${x + 13} ${wy - 15} L${x + 27} ${wy - 15} L${x + 32} ${wy} M${x + 13} ${wy - 15} L${x + 17} ${wy} L${x} ${wy} M${x + 17} ${wy} L${x + 27} ${wy - 15}`} />
      <path d={`M${x + 12} ${wy - 15} L${x + 14} ${wy - 30}`} />
      <circle cx={x + 15} cy={wy - 35} r={4} fill="var(--sheet)" />
    </g>
  );
}

function Spring({ x1, x2, y, coils = 9, amp = 9 }: { x1: number; x2: number; y: number; coils?: number; amp?: number }) {
  const lead = 8;
  const len = x2 - x1 - 2 * lead;
  const d = [`M${x1} ${y}`, `L${x1 + lead} ${y}`];
  for (let i = 0; i < coils * 2; i++) d.push(`L${r1(x1 + lead + (len * (i + 0.5)) / (coils * 2))} ${i % 2 ? y + amp : y - amp}`);
  d.push(`L${x2 - lead} ${y}`, `L${x2} ${y}`);
  return <path d={d.join(" ")} {...ink} strokeWidth={1.4} />;
}

/** A line with a highlighter underlay, for an unknown slope or length. */
function HiLine({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--marker)" strokeWidth={9} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} {...ink} strokeWidth={2.2} />
    </g>
  );
}

const dot = (cx: number, cy: number, r = 4.5) => <circle cx={cx} cy={cy} r={r} fill="var(--ink)" />;

/** Free-body box shared by the friction examples. */
function FrictionBox({ mass, push, fricLabel, fricHi, note, noteHi }: { mass: string; push: string; fricLabel: string; fricHi: boolean; note: string; noteHi: boolean }) {
  return (
    <>
      <Ground x1={30} x2={290} y={136} />
      <Box x={130} y={86} w={60} h={50} t={mass} />
      <Arrow x1={66} y1={100} x2={128} y2={100} />
      <Tx x={66} y={90} t={push} />
      <Arrow x1={130} y1={126} x2={94} y2={126} accent={fricHi} />
      <Tx x={88} y={130} t={fricLabel} anchor="end" />
      <Arrow x1={160} y1={86} x2={160} y2={46} />
      <Tx x={168} y={56} t="N" />
      <Arrow x1={160} y1={136} x2={160} y2={170} />
      <Tx x={168} y={166} t="W = mg" />
      <Tx x={206} y={108} t={note} hi={noteHi} muted={!noteHi} />
    </>
  );
}

/**
 * A drawing. The live examples (src/content/live.ts) draw one per value, so
 * theirs take that value, defaulting to the one the example is written for.
 */
type Fig = { alt: string | ((v?: number) => string); draw: (v?: number) => JSX.Element };

const FIGS: Record<string, Fig> = {
  /* ---------------- 00 Tools of physics ---------------- */
  "ft-in-to-m": {
    alt: "A height of 6 ft 3 in marked against a scale in feet and a scale in metres; the reading in metres is the unknown.",
    draw: () => {
      const g = 160;
      const ft = 17;
      const top = g - 6.25 * ft;
      const m = 3.2808 * ft;
      return (
        <>
          <Ground x1={70} x2={262} y={g} />
          <rect x={94} y={top} width={26} height={g - top} rx={3} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
          <line x1={180} y1={g} x2={180} y2={g - 7 * ft} {...ink} strokeWidth={1.2} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <line key={`f${k}`} x1={172} y1={g - k * ft} x2={180} y2={g - k * ft} {...ink} strokeWidth={1} />
          ))}
          {[2, 4].map((k) => (
            <Tx key={`fl${k}`} x={168} y={g - k * ft + 4} t={`${k} ft`} anchor="end" muted size={10} />
          ))}
          {[1, 2].map((k) => (
            <g key={`m${k}`}>
              <line x1={180} y1={r1(g - k * m)} x2={189} y2={r1(g - k * m)} {...ink} strokeWidth={1} />
              <Tx x={193} y={r1(g - k * m - 3)} t={`${k} m`} muted size={10} />
            </g>
          ))}
          <line x1={94} y1={top} x2={236} y2={top} {...faint} />
          <Tx x={88} y={top + 4} t="6 ft 3 in" anchor="end" />
          <Tx x={244} y={top + 4} t="? m" hi />
        </>
      );
    },
  },
  "percent-error": {
    alt: "Three trial results, 0.970, 0.980 and 1.020, and their average on a number line beside the true value 1.000; the gap between average and true value is the error to find.",
    draw: () => {
      const y = 112;
      const X = (v: number) => r1(40 + (v - 0.96) * 3429);
      return (
        <>
          <line x1={30} y1={y} x2={290} y2={y} {...ink} strokeWidth={1.2} />
          {[0.96, 0.97, 0.98, 0.99, 1.0, 1.01, 1.02, 1.03].map((v) => (
            <line key={v} x1={X(v)} y1={y - 4} x2={X(v)} y2={y + 4} {...ink} strokeWidth={1} />
          ))}
          <line x1={X(1)} y1={70} x2={X(1)} y2={y + 6} {...ink} strokeWidth={1.6} />
          <Tx x={X(1) + 6} y={86} t="true 1.000" />
          {[0.97, 0.98, 1.02].map((v) => (
            <g key={v}>
              {dot(X(v), y)}
              <Tx x={X(v)} y={y + 22} t={v.toFixed(3)} anchor="middle" muted size={10} />
            </g>
          ))}
          <line x1={X(0.99)} y1={70} x2={X(0.99)} y2={y - 6} {...faint} />
          <circle cx={X(0.99)} cy={y} r={6.5} style={marker} stroke="var(--ink)" strokeWidth={1.4} />
          <Tx x={X(0.99)} y={y + 40} t="average" anchor="middle" muted size={10} />
          <Dim x1={X(0.99)} y1={70} x2={X(1)} y2={70} t="% error = ?" hi ty={56} />
        </>
      );
    },
  },

  /* ---------------- 01 Describing motion ---------------- */
  "km-h-minutes": {
    alt: "A car driving at 45 km/h for 30 minutes; the distance it covers is the unknown.",
    draw: () => (
      <>
        <Ground x1={14} x2={306} y={128} />
        <Car x={20} y={128} />
        <Car x={236} y={128} ghost />
        <Arrow x1={24} y1={76} x2={92} y2={76} />
        <Tx x={24} y={66} t="v = 45 km/h" />
        <Tx x={188} y={112} t="t = 30 min" anchor="middle" muted />
        <Dim x1={80} y1={152} x2={296} y2={152} t="d = ?" hi ty={172} />
      </>
    ),
  },
  "from-rest": {
    alt: "A car's position each second as it speeds up from rest at 6 m/s², with velocity arrows growing; its speed after 3 s is the unknown.",
    draw: () => {
      const xs = [40, 64, 136, 256];
      return (
        <>
          <Ground x1={14} x2={306} y={140} />
          {xs.map((x, i) => (
            <g key={x}>
              {dot(x, 128)}
              <Tx x={x} y={160} t={`${i} s`} anchor="middle" muted size={10} />
            </g>
          ))}
          <Arrow x1={64} y1={104} x2={82} y2={104} />
          <Arrow x1={136} y1={104} x2={172} y2={104} />
          <Arrow x1={256} y1={104} x2={308} y2={104} accent />
          <Tx x={30} y={108} t="v_i = 0" anchor="middle" />
          <Tx x={282} y={88} t="v = ?" anchor="middle" />
          <Arrow x1={28} y1={40} x2={76} y2={40} />
          <Tx x={84} y={44} t="a = 6 m/s^2" />
          <Tx x={160} y={176} t="one dot per second" anchor="middle" muted size={10} />
        </>
      );
    },
  },
  "vf-and-d": {
    alt: "A cyclist at 14 m/s speeding up at 3.5 m/s² for 3 s; the final speed and the distance covered are unknown.",
    draw: () => (
      <>
        <Ground x1={14} x2={306} y={132} />
        <Bike x={24} y={132} />
        <Bike x={240} y={132} ghost />
        <Arrow x1={24} y1={74} x2={66} y2={74} />
        <Tx x={24} y={64} t="v_i = 14 m/s" />
        <Arrow x1={240} y1={74} x2={300} y2={74} accent />
        <Tx x={240} y={64} t="v_f = ?" />
        <Arrow x1={128} y1={44} x2={176} y2={44} />
        <Tx x={152} y={34} t="a = 3.5 m/s^2" anchor="middle" />
        <Tx x={152} y={112} t="t = 3 s" anchor="middle" muted />
        <Dim x1={56} y1={152} x2={272} y2={152} t="d = ?" hi ty={172} />
      </>
    ),
  },
  stopping: {
    alt: (v = 22) => `A braking car's position every half second as it slows from ${v} m/s to a stop in 2 s; its acceleration and stopping distance are unknown.`,
    draw: (v = 22) => {
      const xs = [60, 146.6, 208.5, 245.6, 258];
      return (
        <>
          <Ground x1={10} x2={310} y={136} />
          <Car x={10} y={136} w={50} />
          {xs.slice(1).map((x) => dot(x, 124))}
          <Arrow x1={14} y1={86} x2={64} y2={86} />
          <Tx x={14} y={76} t={`v_i = ${v} m/s`} />
          <Tx x={258} y={108} t="v_f = 0" anchor="middle" />
          <Arrow x1={232} y1={52} x2={176} y2={52} accent />
          <Tx x={204} y={38} t="a = ?" anchor="middle" />
          <Tx x={306} y={24} t="t = 2 s" anchor="end" muted />
          <Dim x1={60} y1={156} x2={258} y2={156} t="d = ?" hi ty={174} />
        </>
      );
    },
  },
  "graph-slope": {
    alt: "A velocity–time graph with a straight line from −2 m/s at 5 s to 0 at 6 s; its slope, the acceleration, is the unknown.",
    draw: () => {
      const X = (t: number) => 40 + (t - 4) * 70;
      const Y = (v: number) => 60 - v * 40;
      return (
        <>
          <line x1={40} y1={18} x2={40} y2={162} {...ink} strokeWidth={1.2} />
          <line x1={40} y1={Y(0)} x2={292} y2={Y(0)} {...ink} strokeWidth={1.2} />
          <Tx x={46} y={24} t="v (m/s)" muted size={10} />
          <Tx x={292} y={Y(0) - 8} t="t (s)" anchor="end" muted size={10} />
          {[5, 6, 7].map((t) => (
            <g key={t}>
              <line x1={X(t)} y1={Y(0) - 4} x2={X(t)} y2={Y(0) + 4} {...ink} strokeWidth={1} />
              <Tx x={X(t)} y={Y(0) - 8} t={`${t}`} anchor="middle" muted size={10} />
            </g>
          ))}
          <line x1={36} y1={Y(-2)} x2={44} y2={Y(-2)} {...ink} strokeWidth={1} />
          <Tx x={32} y={Y(-2) + 4} t="−2" anchor="end" muted size={10} />
          <Tx x={32} y={Y(0) + 4} t="0" anchor="end" muted size={10} />
          <line x1={X(5)} y1={Y(-2)} x2={X(6)} y2={Y(-2)} {...faint} />
          <line x1={X(6)} y1={Y(-2)} x2={X(6)} y2={Y(0)} {...faint} />
          <HiLine x1={X(5)} y1={Y(-2)} x2={X(6)} y2={Y(0)} />
          {dot(X(5), Y(-2), 3.5)}
          {dot(X(6), Y(0), 3.5)}
          <Tx x={X(5) - 6} y={Y(-2) - 8} t="(5, −2)" anchor="end" size={11} />
          <Tx x={X(5.5)} y={Y(-2) + 18} t="Δt = 1 s" anchor="middle" muted size={11} />
          <Tx x={X(6) + 8} y={Y(-1) + 4} t="Δv = 2 m/s" muted size={11} />
          <Tx x={X(6) + 8} y={Y(0) + 16} t="(6, 0)" size={11} />
          <Tx x={X(6.6)} y={Y(-2.2)} t="slope = a = ?" anchor="middle" />
        </>
      );
    },
  },

  /* ---------------- 02 Falling objects ---------------- */
  "drop-5s": {
    alt: "A rock dropped from rest off a cliff, shown once a second for 5 s, the gaps growing as it speeds up; the cliff's height and the impact speed are unknown.",
    draw: () => {
      const ys = [40, 45, 60, 85, 119, 158];
      return (
        <>
          <path d="M14 164 L14 40 L100 40 L100 164 Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} />
          <Ground x1={100} x2={306} y={164} />
          {ys.map((y, i) => (
            <circle key={y} cx={118} cy={y} r={i === ys.length - 1 ? 5 : 3.5} fill="var(--ink)" />
          ))}
          <Tx x={128} y={32} t="v_i = 0" muted size={11} />
          <Tx x={128} y={150} t="t = 5 s" muted size={11} />
          <line x1={126} y1={40} x2={196} y2={40} {...faint} />
          <Dim x1={190} y1={40} x2={190} y2={164} t="h = ?" hi tx={200} ty={106} anchor="start" />
          <Tx x={306} y={24} t="impact speed = ?" anchor="end" hi />
        </>
      );
    },
  },
  "thrown-down": {
    alt: "A ball thrown straight down at 10 m/s from the top of a 120 m tower; its landing speed and the time it falls are unknown.",
    draw: () => (
      <>
        <rect x={40} y={40} width={40} height={124} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} />
        {[64, 92, 120].map((y) => (
          <line key={y} x1={52} y1={y} x2={68} y2={y} stroke="var(--rule-strong)" strokeWidth={1} />
        ))}
        <Ground x1={14} x2={306} y={164} />
        {dot(100, 40, 6)}
        <Arrow x1={100} y1={50} x2={100} y2={80} />
        <Tx x={108} y={70} t="v_i = 10 m/s" />
        <line x1={100} y1={86} x2={100} y2={116} {...faint} />
        <Arrow x1={100} y1={120} x2={100} y2={158} accent />
        <Tx x={108} y={146} t="v_f = ?" />
        <line x1={106} y1={40} x2={206} y2={40} {...faint} />
        <Dim x1={200} y1={40} x2={200} y2={164} t="120 m" tx={208} ty={106} anchor="start" />
        <Tx x={306} y={24} t="t = ?" anchor="end" hi />
      </>
    ),
  },
  "thrown-up": {
    alt: (v = 20) => `A ball thrown straight up at ${v} m/s, rising to rest at the top and falling back to the hand; the height and the time back to the hand are unknown.`,
    draw: (v = 20) => (
      <>
        <Ground x1={14} x2={306} y={164} />
        {dot(132, 150, 6)}
        {dot(132, 40, 6)}
        <Arrow x1={124} y1={140} x2={124} y2={52} width={1.2} />
        <Arrow x1={140} y1={52} x2={140} y2={140} width={1.2} />
        <Tx x={122} y={36} t="v = 0 at the top" anchor="end" muted size={11} />
        <Arrow x1={100} y1={154} x2={100} y2={116} />
        <Tx x={94} y={136} t={`v_i = ${v} m/s`} anchor="end" />
        <line x1={140} y1={40} x2={206} y2={40} {...faint} />
        <line x1={140} y1={150} x2={206} y2={150} {...faint} />
        <Dim x1={200} y1={150} x2={200} y2={40} t="h = ?" hi tx={210} ty={98} anchor="start" />
        <Arrow x1={270} y1={72} x2={270} y2={108} />
        <Tx x={270} y={62} t="a = −10 m/s^2" anchor="middle" size={11} />
        <Tx x={306} y={24} t="back in hand: t = ?" anchor="end" hi size={11} />
      </>
    ),
  },
  "rescue-plane": {
    alt: "A plane flying level at 40 m/s, 125 m above the water, drops a package that curves down to the water; the fall time and how far ahead it lands are unknown.",
    draw: () => {
      const pts = Array.from({ length: 11 }, (_, i) => {
        const t = i / 2;
        return `${i ? "L" : "M"}${r1(58 + 40 * t)} ${r1(54 + (90 * t * t) / 25)}`;
      }).join(" ");
      return (
        <>
          <path d="M34 38 Q34 33 40 33 L74 33 Q84 33 86 38 Q84 43 74 43 L40 43 Q34 43 34 38 Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
          <path d="M38 33 L32 22 L42 22 L50 33 M56 38 L64 47 L70 47 L68 38" fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} strokeLinejoin="round" />
          <line x1={14} y1={144} x2={306} y2={144} {...ink} strokeWidth={1.4} />
          <path d="M24 150 q6 -3 12 0 t12 0 M124 150 q6 -3 12 0 t12 0 M200 150 q6 -3 12 0 t12 0" fill="none" stroke="var(--rule-strong)" strokeWidth={1} />
          <path d={pts} {...faint} strokeDasharray="2 5" />
          <rect x={54} y={50} width={8} height={8} fill="var(--ink)" />
          {dot(258, 144, 4)}
          <Arrow x1={92} y1={38} x2={132} y2={38} />
          <Tx x={138} y={42} t="v_x = 40 m/s" />
          <Dim x1={20} y1={38} x2={20} y2={144} t="125 m" tx={26} ty={98} anchor="start" />
          <Dim x1={58} y1={157} x2={258} y2={157} t="d_x = ?" hi ty={173} />
          <Tx x={306} y={24} t="t = ?" anchor="end" hi />
        </>
      );
    },
  },
  "cliff-stone": {
    alt: "A stone thrown horizontally at 15 m/s off a 44 m cliff, curving down to the ground; the time, the distance out and the downward speed at impact are unknown.",
    draw: () => {
      const pts = Array.from({ length: 13 }, (_, i) => {
        const t = (i / 12) * 2.966;
        return `${i ? "L" : "M"}${r1(80 + 60 * t)} ${r1(40 + 12.5 * t * t)}`;
      }).join(" ");
      return (
        <>
          <path d="M14 150 L14 40 L80 40 L80 150 Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} />
          <Ground x1={80} x2={306} y={150} />
          <path d={pts} {...faint} strokeDasharray="2 5" />
          {dot(80, 40, 5)}
          {dot(258, 150, 4)}
          <Arrow x1={82} y1={24} x2={126} y2={24} />
          <Tx x={132} y={28} t="v_x = 15 m/s" />
          <Dim x1={26} y1={40} x2={26} y2={150} t="44 m" tx={32} ty={100} anchor="start" />
          <Arrow x1={270} y1={112} x2={270} y2={144} accent />
          <Tx x={278} y={124} t="v_y = ?" size={11} />
          <Dim x1={80} y1={161} x2={258} y2={161} t="d_x = ?" hi ty={173} />
          <Tx x={306} y={60} t="t = ?" anchor="end" hi />
        </>
      );
    },
  },

  /* ---------------- 03 Newton's laws ---------------- */
  "net-force": {
    alt: "A tug of war drawn twice: 300 N right against 200 N left, then 300 N right against 400 N left; the net force each time is unknown.",
    draw: () => {
      const row = (y: number, left: number, tag: string) => (
        <g>
          <line x1={40} y1={y} x2={280} y2={y} stroke="var(--rule-strong)" strokeWidth={2} />
          <Arrow x1={166} y1={y} x2={241} y2={y} />
          <Tx x={204} y={y - 9} t="300 N" anchor="middle" />
          <Arrow x1={154} y1={y} x2={154 - left / 4} y2={y} />
          <Tx x={154 - left / 8} y={y - 9} t={`${left} N`} anchor="middle" />
          <circle cx={160} cy={y} r={4.5} fill="var(--ink)" />
          <Tx x={14} y={y + 4} t={tag} muted size={10} />
          <Tx x={160} y={y + 24} t="F_net = ?" anchor="middle" hi />
        </g>
      );
      return (
        <>
          {row(56, 200, "first")}
          {row(130, 400, "then")}
        </>
      );
    },
  },
  "fbd-accel": {
    alt: (f = 25) => `A 35 kg crate pushed right by 50 N and 20 N, with ${f} N of friction to the left; its acceleration is unknown.`,
    draw: (f = 25) => (
      <>
        <Ground x1={40} x2={290} y={130} />
        <Box x={130} y={80} w={60} h={50} t="35 kg" />
        <Arrow x1={190} y1={95} x2={250} y2={95} />
        <Tx x={256} y={99} t="50 N" />
        <Arrow x1={190} y1={116} x2={214} y2={116} />
        <Tx x={220} y={120} t="20 N" />
        <Arrow x1={130} y1={120} x2={100} y2={120} />
        <Tx x={94} y={124} t={`friction ${f} N`} anchor="end" />
        {/* With friction matching the pushes there is no acceleration, so no arrow to suggest one. */}
        {f < 70 && <Arrow x1={136} y1={56} x2={186} y2={56} accent />}
        <Tx x={161} y={f < 70 ? 42 : 58} t="a = ?" anchor="middle" hi={f >= 70} />
      </>
    ),
  },
  "weight-jupiter": {
    alt: "The same person on Earth, where g is 10 m/s², and on Jupiter, where g is 26.7 m/s²; the weight on Jupiter is unknown.",
    draw: () => (
      <>
        <path d={arc(85, 220, 110, -140, -50)} {...ink} />
        <Box x={75} y={90} w={20} h={20} />
        <Arrow x1={85} y1={100} x2={85} y2={120} />
        <Tx x={85} y={66} t="150 lb = ? N" anchor="middle" hi />
        <Tx x={85} y={84} t="g = 10 m/s^2" anchor="middle" muted size={11} />
        <Tx x={103} y={106} t="m = ?" hi />
        <Tx x={85} y={168} t="Earth" anchor="middle" muted />
        <path d={arc(240, 380, 270, -104, -76)} {...ink} />
        <Box x={230} y={90} w={20} h={20} />
        <Arrow x1={240} y1={100} x2={240} y2={153} accent />
        <Tx x={250} y={140} t="W = ?" />
        <Tx x={240} y={84} t="g = 26.7 m/s^2" anchor="middle" muted size={11} />
        <Tx x={240} y={172} t="Jupiter" anchor="middle" muted />
      </>
    ),
  },
  "two-blocks": {
    alt: "A 30 N pull drags a 4 kg block, which tows a 2 kg block on a string, against 8 N and 6 N of friction; the acceleration and the string's tension are unknown.",
    draw: () => (
      <>
        <Ground x1={14} x2={306} y={130} />
        <Box x={50} y={96} w={46} h={34} t="2 kg" />
        <line x1={96} y1={113} x2={150} y2={113} {...ink} strokeWidth={1.4} />
        <Box x={150} y={92} w={56} h={38} t="4 kg" />
        <Arrow x1={206} y1={111} x2={274} y2={111} />
        <Tx x={240} y={100} t="F = 30 N" anchor="middle" />
        <Tx x={123} y={104} t="T = ?" anchor="middle" hi />
        <Arrow x1={50} y1={125} x2={30} y2={125} />
        <Tx x={40} y={152} t="f = 6 N" anchor="middle" muted size={11} />
        <Arrow x1={150} y1={125} x2={124} y2={125} />
        <Tx x={137} y={152} t="f = 8 N" anchor="middle" muted size={11} />
        <Arrow x1={104} y1={56} x2={164} y2={56} accent />
        <Tx x={170} y={60} t="a = ?" />
      </>
    ),
  },
  mu: {
    alt: "A 35 kg box pushed across the floor at constant speed with 80 N, showing friction, the normal force and weight; the coefficient of kinetic friction is unknown.",
    draw: () => (
      <>
        <FrictionBox mass="35 kg" push="push 80 N" fricLabel="f" fricHi={false} note="μ_k = ?" noteHi />
        <Arrow x1={226} y1={44} x2={276} y2={44} width={1.2} />
        <Tx x={251} y={34} t="constant v" anchor="middle" muted size={11} />
      </>
    ),
  },
  static: {
    alt: "A 20 kg box pushed with 35 N, showing static friction, the normal force and weight, with μs = 0.25; whether it moves and the friction force are unknown.",
    draw: () => (
      <>
        <FrictionBox mass="20 kg" push="push 35 N" fricLabel="f_s = ?" fricHi note="μ_s = 0.25" noteHi={false} />
        <Tx x={276} y={44} t="moves?" anchor="middle" hi />
      </>
    ),
  },

  /* ---------------- 04 Circular motion ---------------- */
  "car-curve": {
    alt: (v = 20) => `A car seen from above on a curve of radius 100 m at ${v} m/s; its acceleration toward the centre of the curve is unknown.`,
    draw: (v = 20) => {
      const C = [70, 168] as const;
      const [cx, cy] = polar(C[0], C[1], 130, -45);
      const [rx, ry] = polar(C[0], C[1], 130, -15);
      return (
        <>
          <path d={arc(C[0], C[1], 118, -88, -4)} {...ink} strokeWidth={1.2} />
          <path d={arc(C[0], C[1], 142, -88, -4)} {...ink} strokeWidth={1.2} />
          <path d={arc(C[0], C[1], 130, -88, -4)} {...faint} />
          <line x1={C[0]} y1={C[1]} x2={rx} y2={ry} {...faint} />
          <Tx x={150} y={172} t="r = 100 m" anchor="middle" muted size={11} />
          {dot(C[0], C[1], 3)}
          <Tx x={C[0] + 8} y={176} t="centre" muted size={10} />
          <rect x={cx - 13} y={cy - 7} width={26} height={14} rx={4} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} transform={`rotate(45 ${cx} ${cy})`} />
          <Arrow x1={r1(cx + 14)} y1={r1(cy + 14)} x2={r1(cx + 40)} y2={r1(cy + 40)} />
          <Tx x={r1(cx + 44)} y={r1(cy + 44)} t={`v = ${v} m/s`} />
          <Arrow x1={r1(cx - 12)} y1={r1(cy + 12)} x2={r1(cx - 44)} y2={r1(cy + 44)} accent />
          <Tx x={r1(cx - 50)} y={r1(cy + 40)} t="a_c = ?" anchor="end" />
        </>
      );
    },
  },
  "ride-period": {
    alt: "A ride turning in a circle of radius 5 m, once every 4 s; the rider's speed and centripetal acceleration are unknown.",
    draw: () => {
      const [ax, ay] = polar(130, 92, 78, -40);
      const [rx, ry] = polar(130, 92, 62, 140);
      return (
        <>
          <circle cx={130} cy={92} r={62} {...ink} />
          {dot(130, 92, 3)}
          <line x1={130} y1={92} x2={rx} y2={ry} {...faint} />
          <Tx x={100} y={137} t="r = 5 m" muted size={11} />
          <path d={arc(130, 92, 78, -150, -40)} {...ink} strokeWidth={1.2} />
          <Arrow x1={r1(ax - 6.4)} y1={r1(ay - 7.7)} x2={ax} y2={ay} width={1.2} />
          <Tx x={200} y={34} t="one turn: T = 4 s" />
          <circle cx={192} cy={92} r={7} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
          <Arrow x1={192} y1={102} x2={192} y2={146} accent />
          <Tx x={202} y={134} t="v = ?" />
          <Arrow x1={184} y1={92} x2={150} y2={92} accent />
          <Tx x={167} y={80} t="a_c = ?" anchor="middle" size={11} />
        </>
      );
    },
  },
  "rock-string": {
    alt: "A 0.4 kg rock swung on a 1 m string in a horizontal circle at 10 m/s, seen from above; the string's pull is unknown.",
    draw: () => {
      const [bx, by] = polar(110, 96, 70, -30);
      return (
        <>
          <circle cx={110} cy={96} r={70} {...faint} />
          <line x1={110} y1={96} x2={bx} y2={by} {...ink} strokeWidth={1.2} />
          <Arrow x1={r1(bx - 9)} y1={r1(by + 5)} x2={r1(bx - 44)} y2={r1(by + 25)} accent />
          {dot(110, 96, 5)}
          <circle cx={bx} cy={by} r={8} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
          <Tx x={136} y={110} t="T = ?" />
          <Tx x={128} y={70} t="1 m" anchor="end" muted size={11} />
          <Tx x={r1(bx + 12)} y={r1(by - 8)} t="0.4 kg" />
          <Arrow x1={r1(bx + 5)} y1={r1(by + 8)} x2={r1(bx + 26)} y2={r1(by + 44)} />
          <Tx x={r1(bx + 30)} y={r1(by + 52)} t="v = 10 m/s" />
          <Tx x={306} y={174} t="seen from above" anchor="end" muted size={10} />
        </>
      );
    },
  },
  runner: {
    alt: "A 50 kg runner on a curved track of radius 30 m, with 68 N of friction pointing toward the centre; her speed is unknown.",
    draw: () => {
      const [px, py] = polar(160, 160, 107, -60);
      const [rx, ry] = polar(160, 160, 107, -120);
      return (
        <>
          <path d={arc(160, 160, 96, -180, 0)} {...ink} strokeWidth={1.2} />
          <path d={arc(160, 160, 118, -180, 0)} {...ink} strokeWidth={1.2} />
          <line x1={160} y1={160} x2={rx} y2={ry} {...faint} />
          <Tx x={128} y={124} t="r = 30 m" anchor="end" muted size={11} />
          {dot(160, 160, 3)}
          <Arrow x1={r1(px - 4)} y1={r1(py + 7)} x2={r1(px - 22)} y2={r1(py + 38)} />
          <Tx x={178} y={128} t="F_c = 68 N" />
          <Arrow x1={r1(px + 7)} y1={r1(py + 4)} x2={r1(px + 36)} y2={r1(py + 20)} accent />
          <Tx x={r1(px + 42)} y={r1(py + 18)} t="v = ?" />
          <circle cx={px} cy={py} r={6.5} fill="var(--ink)" />
          <Tx x={r1(px + 10)} y={r1(py - 8)} t="50 kg" />
        </>
      );
    },
  },
  "billiards-gravity": {
    alt: "Two billiard balls of 0.3 kg and 0.4 kg, 0.3 m apart centre to centre, pulling on each other; the force between them is unknown.",
    draw: () => (
      <>
        <circle cx={96} cy={88} r={20} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
        <circle cx={226} cy={88} r={24} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
        <Tx x={96} y={92} t="0.3 kg" anchor="middle" size={10} />
        <Tx x={226} y={92} t="0.4 kg" anchor="middle" size={10} />
        <Arrow x1={120} y1={88} x2={150} y2={88} accent />
        <Arrow x1={200} y1={88} x2={170} y2={88} accent />
        <Tx x={160} y={64} t="F = ?" anchor="middle" />
        <line x1={96} y1={112} x2={96} y2={142} {...faint} />
        <line x1={226} y1={116} x2={226} y2={142} {...faint} />
        <Dim x1={96} y1={136} x2={226} y2={136} t="r = 0.3 m" ty={154} />
        <Tx x={160} y={174} t="G = 6.67 × 10^{−11} N·m^2/kg^2" anchor="middle" muted size={10} />
      </>
    ),
  },
  "earth-weight": {
    alt: "A 50 kg student standing on Earth, with Earth's radius and mass marked; the gravitational force between them is unknown. Not to scale.",
    draw: () => {
      const [rx, ry] = polar(110, 112, 56, -30);
      return (
        <>
          <circle cx={110} cy={112} r={56} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
          <Tx x={110} y={146} t="Earth" anchor="middle" muted />
          {dot(110, 112, 3)}
          <line x1={110} y1={112} x2={rx} y2={ry} {...faint} />
          <Tx x={r1(rx + 8)} y={r1(ry + 2)} t="r = 6.37 × 10^6 m" size={11} />
          <Tx x={178} y={150} t="M = 5.98 × 10^{24} kg" muted size={11} />
          <rect x={104} y={42} width={12} height={14} rx={2} fill="var(--ink)" />
          <Tx x={124} y={40} t="50 kg student" size={11} />
          <Arrow x1={110} y1={60} x2={110} y2={96} accent />
          <Tx x={118} y={84} t="F = ?" />
          <Tx x={306} y={20} t="not to scale" anchor="end" muted size={10} />
        </>
      );
    },
  },

  /* ---------------- 05 Work, energy and power ---------------- */
  "work-basic": {
    alt: "A box pushed with 40 N across 2.5 m of floor; the work done is unknown.",
    draw: () => (
      <>
        <Ground x1={20} x2={300} y={130} />
        <Box x={90} y={90} w={50} h={40} />
        <Box x={220} y={90} w={50} h={40} dashed />
        <Arrow x1={36} y1={110} x2={88} y2={110} />
        <Tx x={62} y={98} t="F = 40 N" anchor="middle" />
        <line x1={90} y1={134} x2={90} y2={156} {...faint} />
        <line x1={220} y1={134} x2={220} y2={156} {...faint} />
        <Dim x1={90} y1={150} x2={220} y2={150} t="d = 2.5 m" ty={170} />
        <Tx x={155} y={62} t="W = ?" anchor="middle" hi />
      </>
    ),
  },
  "net-work": {
    alt: "A sled pulled 2 m by a rope with 180 N against 60 N of friction; the work done by the rope, by friction and in total is unknown.",
    draw: () => (
      <>
        <Ground x1={20} x2={300} y={130} />
        <rect x={100} y={98} width={50} height={22} rx={3} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} />
        <path d="M108 120 L108 126 M142 120 L142 126 M96 126 L156 126 Q166 126 166 116" {...ink} strokeWidth={1.5} />
        <Arrow x1={152} y1={108} x2={232} y2={108} />
        <Tx x={192} y={98} t="rope 180 N" anchor="middle" />
        <Arrow x1={98} y1={122} x2={60} y2={122} />
        <Tx x={72} y={112} t="f = 60 N" anchor="middle" />
        <line x1={100} y1={134} x2={100} y2={156} {...faint} />
        <line x1={236} y1={134} x2={236} y2={156} {...faint} />
        <Dim x1={100} y1={150} x2={236} y2={150} t="d = 2 m" ty={170} />
        <Tx x={168} y={58} t="W_rope, W_f, W_net = ?" anchor="middle" hi />
      </>
    ),
  },
  "pe-trampoline": {
    alt: "A 40 kg gymnast 3 m above a trampoline; her gravitational potential energy there is unknown.",
    draw: () => (
      <>
        <Ground x1={60} x2={262} y={166} />
        <path d="M100 146 Q160 152 220 146" {...ink} strokeWidth={1.6} />
        <path d="M106 146 L100 166 M214 146 L220 166" {...ink} />
        <g {...ink}>
          <circle cx={160} cy={36} r={6} fill="var(--sheet)" />
          <path d="M160 42 L160 64 M148 50 L172 50 M160 64 L152 78 M160 64 L168 78" />
        </g>
        <Tx x={178} y={40} t="40 kg" />
        <line x1={170} y1={78} x2={246} y2={78} {...faint} />
        <line x1={222} y1={146} x2={246} y2={146} {...faint} />
        <Dim x1={240} y1={146} x2={240} y2={78} t="h = 3 m" tx={248} ty={116} anchor="start" />
        <Tx x={64} y={64} t="PE = ?" anchor="middle" hi />
      </>
    ),
  },
  spring: {
    alt: "A spring with k = 35 N/m stretched 0.3 m past its relaxed length; the energy it stores is unknown.",
    draw: () => (
      <>
        <line x1={30} y1={60} x2={30} y2={122} {...ink} strokeWidth={1.6} />
        {[66, 78, 90, 102, 114].map((y) => (
          <line key={y} x1={30} y1={y} x2={22} y2={y + 8} stroke="var(--rule-strong)" strokeWidth={1} />
        ))}
        <Ground x1={30} x2={290} y={122} />
        <Spring x1={30} x2={190} y={100} />
        <Box x={190} y={78} w={46} h={44} />
        <line x1={150} y1={62} x2={150} y2={122} {...faint} />
        <Tx x={150} y={54} t="relaxed" anchor="middle" muted size={11} />
        <line x1={190} y1={126} x2={190} y2={146} {...faint} />
        <Dim x1={150} y1={140} x2={190} y2={140} t="x = 0.3 m" ty={160} />
        <Tx x={88} y={74} t="k = 35 N/m" anchor="middle" muted size={11} />
        <Tx x={266} y={64} t="PE = ?" anchor="middle" hi />
      </>
    ),
  },
  ke: {
    alt: "A 0.4 kg ball flying at 20 m/s; its kinetic energy is unknown.",
    draw: () => (
      <>
        <path d="M70 84 L98 84 M58 92 L98 92 M72 100 L98 100" stroke="var(--rule-strong)" strokeWidth={1.4} strokeLinecap="round" />
        <circle cx={120} cy={92} r={16} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
        <Tx x={120} y={128} t="0.4 kg" anchor="middle" muted size={11} />
        <Arrow x1={142} y1={92} x2={222} y2={92} />
        <Tx x={182} y={80} t="v = 20 m/s" anchor="middle" />
        <Tx x={160} y={160} t="KE = ?" anchor="middle" hi />
      </>
    ),
  },
  coaster: {
    alt: (h = 20) => `A roller-coaster car at rest at the top of ${/^(8|11|18)/.test(String(h)) ? "an" : "a"} ${h} m drop; its speed at the bottom is unknown.`,
    draw: (h = 20) => (
      <>
        <Ground x1={14} x2={306} y={164} />
        {[96, 128, 220, 262].map((x) => (
          <line key={x} x1={x} y1={164} x2={x} y2={x < 150 ? (x < 110 ? 70 : 128) : x < 240 ? 141 : 116} stroke="var(--rule-strong)" strokeWidth={1} />
        ))}
        <path d="M14 44 L70 44 C110 44 118 150 168 150 C214 150 236 108 306 108" {...ink} strokeWidth={1.8} />
        <rect x={38} y={30} width={28} height={10} rx={2} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
        <circle cx={44} cy={42} r={2.5} fill="var(--ink)" />
        <circle cx={60} cy={42} r={2.5} fill="var(--ink)" />
        <Tx x={52} y={22} t="v_i = 0" anchor="middle" />
        <rect x={154} y={136} width={28} height={10} rx={2} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
        <circle cx={160} cy={148} r={2.5} fill="var(--ink)" />
        <circle cx={176} cy={148} r={2.5} fill="var(--ink)" />
        <Arrow x1={188} y1={136} x2={230} y2={136} accent />
        <Tx x={209} y={124} t="v = ?" anchor="middle" />
        <line x1={20} y1={150} x2={152} y2={150} {...faint} />
        <Dim x1={20} y1={44} x2={20} y2={150} t={`h = ${h} m`} tx={28} ty={104} anchor="start" />
      </>
    ),
  },
  elevator: {
    alt: "A 1000 kg elevator lifted 30 m by a 15 kW motor; the time it takes is unknown.",
    draw: () => (
      <>
        <line x1={110} y1={24} x2={110} y2={164} {...ink} strokeWidth={1.2} />
        <line x1={190} y1={24} x2={190} y2={164} {...ink} strokeWidth={1.2} />
        <Ground x1={60} x2={260} y={164} />
        <rect x={130} y={8} width={40} height={16} rx={2} fill="var(--ink)" />
        <Tx x={198} y={20} t="motor 15 kW" size={11} />
        <line x1={150} y1={24} x2={150} y2={124} {...ink} strokeWidth={1} />
        <Box x={122} y={34} w={56} h={38} dashed />
        <Box x={122} y={124} w={56} h={38} t="1000 kg" />
        <line x1={180} y1={72} x2={220} y2={72} {...faint} />
        <line x1={180} y1={162} x2={220} y2={162} {...faint} />
        <Dim x1={214} y1={162} x2={214} y2={72} t="h = 30 m" tx={222} ty={120} anchor="start" />
        <Tx x={64} y={96} t="t = ?" anchor="middle" hi />
      </>
    ),
  },

  /* ---------------- 06 Momentum ---------------- */
  "p-car": {
    alt: "A 2250 kg car moving at 26 m/s; its momentum is unknown.",
    draw: () => (
      <>
        <Ground x1={20} x2={300} y={136} />
        <Car x={90} y={136} w={80} />
        <Arrow x1={178} y1={112} x2={238} y2={112} />
        <Tx x={208} y={100} t="v = 26 m/s" anchor="middle" />
        <Tx x={130} y={80} t="2250 kg" anchor="middle" muted />
        <Tx x={160} y={164} t="p = ?" anchor="middle" hi />
      </>
    ),
  },
  impulse: {
    alt: "A force–time graph: a constant 400 N for 0.04 s, with the area under it, the impulse, to find.",
    draw: () => (
      <>
        <line x1={50} y1={22} x2={50} y2={150} {...ink} strokeWidth={1.2} />
        <line x1={50} y1={150} x2={292} y2={150} {...ink} strokeWidth={1.2} />
        <Tx x={56} y={28} t="F (N)" muted size={10} />
        <Tx x={292} y={142} t="t (s)" anchor="end" muted size={10} />
        <rect x={110} y={60} width={80} height={90} style={marker} stroke="var(--ink)" strokeWidth={1.6} />
        <line x1={46} y1={60} x2={110} y2={60} {...faint} />
        <Tx x={44} y={64} t="400" anchor="end" muted size={10} />
        <Tx x={150} y={110} t="impulse = ?" anchor="middle" />
        <Dim x1={110} y1={162} x2={190} y2={162} t="Δt = 0.04 s" ty={178} />
      </>
    ),
  },
  golf: {
    alt: "A golf club hitting a 0.1 kg ball off a tee with 500 N for 0.01 s; the ball's launch speed is unknown.",
    draw: () => (
      <>
        <Ground x1={20} x2={300} y={150} />
        <path d="M118 150 L118 138 M112 138 L124 138" {...ink} />
        <circle cx={118} cy={129} r={8} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
        <Tx x={118} y={112} t="0.1 kg" anchor="middle" muted size={11} />
        <line x1={46} y1={28} x2={96} y2={126} {...ink} strokeWidth={1.8} />
        <path d="M88 122 L108 126 L106 140 L86 136 Z" fill="var(--ink)" />
        <Tx x={24} y={170} t="F = 500 N for 0.01 s" muted size={11} />
        <Arrow x1={130} y1={124} x2={196} y2={92} accent />
        <Tx x={202} y={92} t="v = ?" />
      </>
    ),
  },
  airbag: {
    alt: "Two force–time pulses with the same area, the same change in momentum: a tall narrow one for a stop in 0.01 s and a low wide one for the air bag's 0.4 s; the air bag's force is unknown.",
    draw: () => (
      <>
        <line x1={40} y1={18} x2={40} y2={150} {...ink} strokeWidth={1.2} />
        <line x1={40} y1={150} x2={300} y2={150} {...ink} strokeWidth={1.2} />
        <Tx x={46} y={24} t="F" muted size={11} />
        <Tx x={300} y={166} t="t" anchor="end" muted size={11} />
        <rect x={46} y={128} width={180} height={22} style={marker} stroke="var(--ink)" strokeWidth={1.5} />
        <rect x={46} y={30} width={8} height={120} fill="none" stroke="var(--ink)" strokeWidth={1.5} />
        <Tx x={62} y={42} t="sudden stop: 0.01 s" muted size={11} />
        <Tx x={136} y={122} t="air bag: 0.4 s" anchor="middle" size={11} />
        <Tx x={234} y={142} t="F = ?" />
        <Tx x={300} y={72} t="same area: same Δp" anchor="end" muted size={11} />
        <Tx x={300} y={88} t="(not to scale)" anchor="end" muted size={10} />
      </>
    ),
  },
  tackle: {
    alt: "A 100 kg player running right at 5 m/s meets a 75 kg player running left at 4 m/s, and they hold on; their speed together afterward is unknown.",
    draw: () => (
      <>
        <Ground x1={14} x2={306} y={136} />
        <Box x={60} y={76} w={50} h={60} t="100 kg" />
        <Box x={200} y={88} w={40} h={48} t="75 kg" />
        <Arrow x1={60} y1={58} x2={110} y2={58} />
        <Tx x={85} y={48} t="5 m/s" anchor="middle" />
        <Arrow x1={240} y1={70} x2={200} y2={70} />
        <Tx x={220} y={60} t="4 m/s" anchor="middle" />
        <Tx x={160} y={164} t="stuck together after: v = ?" anchor="middle" hi />
      </>
    ),
  },
  railcars: {
    alt: (n = 4) =>
      `A 20,000 kg rail car at 15 m/s about to hit ${["", "one identical car", "two identical cars", "three identical cars", "four identical cars"][n]} at rest; the speed of ${["", "both", "all three", "all four", "all five"][n]} coupled together is unknown.`,
    draw: (n = 4) => {
      const rest = [128, 172, 216, 260].slice(0, n);
      const car = (x: number) => (
        <g key={x}>
          <rect x={x} y={98} width={40} height={24} rx={2} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} />
          <circle cx={x + 9} cy={125} r={4} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.3} />
          <circle cx={x + 31} cy={125} r={4} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.3} />
        </g>
      );
      return (
        <>
          <line x1={8} y1={130} x2={312} y2={130} {...ink} strokeWidth={1.4} />
          <path d={Array.from({ length: 26 }, (_, i) => `M${12 + i * 12} 133v4`).join("")} stroke="var(--rule-strong)" strokeWidth={1.5} />
          {car(14)}
          {rest.map(car)}
          <Arrow x1={14} y1={82} x2={58} y2={82} />
          <Tx x={36} y={72} t="15 m/s" anchor="middle" />
          <Tx x={r1((rest[0] + rest[rest.length - 1]) / 2 + 20)} y={86} t="at rest" anchor="middle" muted size={11} />
          <Tx x={160} y={158} t="20,000 kg each" anchor="middle" muted size={11} />
          <Tx x={160} y={34} t={`${["", "both", "all three", "all four", "all five"][n]} coupled: v = ?`} anchor="middle" hi />
        </>
      );
    },
  },
  skaters: {
    alt: "An 85 kg skater and a 34 kg skater push apart from rest; the big skater glides off at 2 m/s and the small skater's speed is unknown.",
    draw: () => (
      <>
        <line x1={14} y1={140} x2={306} y2={140} {...ink} strokeWidth={1.4} />
        <Box x={100} y={70} w={50} h={70} t="85 kg" />
        <Box x={154} y={94} w={32} h={46} t="34 kg" />
        <Arrow x1={96} y1={56} x2={46} y2={56} />
        <Tx x={71} y={46} t="2 m/s" anchor="middle" />
        <Arrow x1={190} y1={80} x2={250} y2={80} accent />
        <Tx x={220} y={66} t="v = ?" anchor="middle" />
        <Tx x={160} y={164} t="both at rest before the push" anchor="middle" muted size={11} />
      </>
    ),
  },
  "right-angle": {
    alt: "Momentum arrows drawn tip to tail: 24,000 kg·m/s east, then 40,000 kg·m/s north; the combined momentum is unknown.",
    draw: () => (
      <>
        <Arrow x1={80} y1={150} x2={152} y2={150} />
        <Tx x={116} y={170} t="p_east = 24,000" anchor="middle" muted size={11} />
        <Arrow x1={152} y1={150} x2={152} y2={30} />
        <Tx x={160} y={94} t="p_north = 40,000" muted size={11} />
        <Arrow x1={80} y1={150} x2={150} y2={33} accent />
        <Tx x={106} y={86} t="p = ?" anchor="end" />
        <Arrow x1={262} y1={64} x2={262} y2={34} width={1.2} />
        <Tx x={262} y={28} t="N" anchor="middle" muted size={11} />
        <Arrow x1={262} y1={64} x2={292} y2={64} width={1.2} />
        <Tx x={298} y={68} t="E" muted size={11} />
        <Tx x={306} y={174} t="kg·m/s" anchor="end" muted size={10} />
      </>
    ),
  },
  /* ---------------- Final review: mixed problems ---------------- */
  "mixed-drop-twice": {
    alt: "A 0.5 kg ball dropped from rest off a 20 m ledge; its speed at the ground is unknown, to be found once with motion equations and once with energy.",
    draw: () => (
      <>
        <path d="M14 164 L14 40 L100 40 L100 164 Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} />
        <Ground x1={100} x2={306} y={164} />
        <line x1={116} y1={50} x2={116} y2={148} {...faint} strokeDasharray="2 5" />
        <circle cx={116} cy={40} r={6} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
        <Tx x={128} y={31} t="0.5 kg" />
        <Tx x={178} y={31} t="v_i = 0" muted size={11} />
        <circle cx={116} cy={157} r={6} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} opacity={0.45} />
        <Arrow x1={134} y1={116} x2={134} y2={150} accent />
        <Tx x={142} y={137} t="v = ?" />
        <line x1={124} y1={40} x2={232} y2={40} {...faint} />
        <Dim x1={226} y1={40} x2={226} y2={164} t="h = 20 m" tx={234} ty={106} anchor="start" />
      </>
    ),
  },
  "mixed-car-brake": {
    alt: "A 1200 kg car at 72 km/h braking with a steady 6000 N until it stops; its kinetic energy, its stopping distance and its stopping time are unknown.",
    draw: () => (
      <>
        <Ground x1={14} x2={306} y={136} />
        <Car x={70} y={136} w={70} />
        <Car x={236} y={136} w={70} ghost />
        <Tx x={105} y={56} t="KE = ?" anchor="middle" hi />
        <Tx x={105} y={78} t="1200 kg" anchor="middle" muted />
        <Arrow x1={146} y1={100} x2={196} y2={100} />
        <Tx x={171} y={90} t="v = 72 km/h" anchor="middle" />
        <Arrow x1={66} y1={110} x2={24} y2={110} />
        <Tx x={14} y={98} t="F = 6000 N" />
        <Tx x={271} y={88} t="v_f = 0" anchor="middle" muted />
        <line x1={70} y1={128} x2={70} y2={164} {...faint} />
        <line x1={236} y1={128} x2={236} y2={164} {...faint} />
        <Dim x1={70} y1={158} x2={236} y2={158} t="d = ?" hi ty={174} />
        <Tx x={271} y={64} t="t = ?" anchor="middle" hi />
      </>
    ),
  },
  "mixed-ledge-kick": {
    alt: "A ball kicked horizontally at 12 m/s off a 45 m ledge, curving down to the ground; its time in the air, how far out it lands and its speed at impact are unknown.",
    draw: () => {
      // One scale both ways (110 px for 45 m), so the path and the impact arrow have their true angle.
      const pts = Array.from({ length: 13 }, (_, i) => {
        const t = (i / 12) * 3;
        return `${i ? "L" : "M"}${r1(80 + 29.33 * t)} ${r1(34 + 12.22 * t * t)}`;
      }).join(" ");
      // Impact velocity: along the path's last tangent, drawn just beside the landing ball.
      const u = [0.371, 0.928];
      const end = [r1(168 + 0.928 * 13), r1(144 - 0.371 * 13)];
      return (
        <>
          <path d="M14 150 L14 40 L80 40 L80 150 Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} />
          <Ground x1={80} x2={306} y={150} />
          <path d={pts} {...faint} strokeDasharray="2 5" />
          <circle cx={80} cy={34} r={6} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
          <circle cx={168} cy={144} r={6} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} opacity={0.45} />
          <Arrow x1={92} y1={20} x2={136} y2={20} />
          <Tx x={142} y={24} t="v_x = 12 m/s" />
          <Dim x1={26} y1={40} x2={26} y2={150} t="45 m" tx={32} ty={100} anchor="start" />
          <Arrow x1={r1(end[0] - u[0] * 42)} y1={r1(end[1] - u[1] * 42)} x2={end[0]} y2={end[1]} accent />
          <Tx x={186} y={114} t="v = ?" />
          <Dim x1={80} y1={161} x2={168} y2={161} t="d_x = ?" hi ty={173} />
          <Tx x={306} y={60} t="t = ?" anchor="end" hi />
        </>
      );
    },
  },
  "mixed-flat-curve": {
    alt: "A 900 kg car seen from above on a flat curve of radius 40 m at 12 m/s; the friction force it needs toward the centre and the smallest coefficient of friction that holds it are unknown.",
    draw: () => {
      const C = [70, 168] as const;
      const [cx, cy] = polar(C[0], C[1], 130, -45);
      const [rx, ry] = polar(C[0], C[1], 130, -15);
      return (
        <>
          <path d={arc(C[0], C[1], 118, -88, -4)} {...ink} strokeWidth={1.2} />
          <path d={arc(C[0], C[1], 142, -88, -4)} {...ink} strokeWidth={1.2} />
          <path d={arc(C[0], C[1], 130, -88, -4)} {...faint} />
          <line x1={C[0]} y1={C[1]} x2={rx} y2={ry} {...faint} />
          <Tx x={150} y={172} t="r = 40 m" anchor="middle" muted size={11} />
          {dot(C[0], C[1], 3)}
          <Tx x={C[0] + 8} y={176} t="centre" muted size={10} />
          <rect x={cx - 13} y={cy - 7} width={26} height={14} rx={4} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.5} transform={`rotate(45 ${cx} ${cy})`} />
          <Tx x={r1(cx + 16)} y={r1(cy - 14)} t="900 kg" muted size={11} />
          <Arrow x1={r1(cx + 14)} y1={r1(cy + 14)} x2={r1(cx + 40)} y2={r1(cy + 40)} />
          <Tx x={r1(cx + 44)} y={r1(cy + 44)} t="v = 12 m/s" />
          <Arrow x1={r1(cx - 12)} y1={r1(cy + 12)} x2={r1(cx - 44)} y2={r1(cy + 44)} accent />
          <Tx x={r1(cx - 50)} y={r1(cy + 40)} t="f = ?" anchor="end" />
          <Tx x={306} y={28} t="smallest μ = ?" anchor="end" hi />
          <Tx x={306} y={46} t="flat road" anchor="end" muted size={11} />
        </>
      );
    },
  },
  "mixed-skaters-join": {
    alt: "Before: a 60 kg skater at 5 m/s heads for a 40 kg skater standing still. After: they glide off together; their speed and the kinetic energy lost are unknown.",
    draw: () => (
      <>
        <Tx x={14} y={20} t="before" muted size={10} />
        <line x1={14} y1={72} x2={306} y2={72} {...ink} strokeWidth={1.4} />
        <Box x={50} y={30} w={40} h={42} t="60 kg" />
        <Arrow x1={96} y1={51} x2={146} y2={51} />
        <Tx x={121} y={40} t="5 m/s" anchor="middle" />
        <Box x={210} y={38} w={38} h={34} t="40 kg" />
        <Tx x={229} y={28} t="v = 0" anchor="middle" muted size={11} />
        <Tx x={14} y={104} t="after" muted size={10} />
        <line x1={14} y1={158} x2={306} y2={158} {...ink} strokeWidth={1.4} />
        <Box x={104} y={116} w={40} h={42} t="60 kg" />
        <Box x={144} y={124} w={38} h={34} t="40 kg" />
        <Arrow x1={188} y1={141} x2={238} y2={141} accent />
        <Tx x={213} y={128} t="v' = ?" anchor="middle" />
        <Tx x={306} y={104} t="KE lost = ?" anchor="end" hi />
      </>
    ),
  },
  "mixed-elevator-power": {
    alt: "An elevator motor lifting 800 kg up 12 m in 16 s; its power, in watts and in horsepower, is unknown.",
    draw: () => (
      <>
        <line x1={110} y1={24} x2={110} y2={164} {...ink} strokeWidth={1.2} />
        <line x1={190} y1={24} x2={190} y2={164} {...ink} strokeWidth={1.2} />
        <Ground x1={60} x2={260} y={164} />
        <rect x={130} y={8} width={40} height={16} rx={2} fill="var(--ink)" />
        <Tx x={198} y={20} t="motor" muted size={11} />
        <Tx x={238} y={20} t="P = ?" hi />
        <Tx x={238} y={38} t="in W and hp" muted size={10} />
        <line x1={150} y1={24} x2={150} y2={124} {...ink} strokeWidth={1} />
        <Box x={122} y={34} w={56} h={38} dashed />
        <Box x={122} y={124} w={56} h={38} t="800 kg" />
        <Arrow x1={96} y1={150} x2={96} y2={82} width={1.4} />
        <Tx x={88} y={120} t="t = 16 s" anchor="end" muted />
        <line x1={180} y1={72} x2={220} y2={72} {...faint} />
        <line x1={180} y1={162} x2={220} y2={162} {...faint} />
        <Dim x1={214} y1={162} x2={214} y2={72} t="h = 12 m" tx={222} ty={120} anchor="start" />
      </>
    ),
  },
};

export function hasExampleFigure(id: string) {
  return id in FIGS;
}

export function ExampleFigure({ id, v }: { id: string; v?: number }) {
  const fig = FIGS[id];
  if (!fig) return null;
  return (
    <figure className="example-fig">
      <svg className="dwg" viewBox="0 0 320 180" role="img" aria-label={typeof fig.alt === "function" ? fig.alt(v) : fig.alt}>
        {fig.draw(v)}
      </svg>
    </figure>
  );
}
