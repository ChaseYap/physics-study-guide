/**
 * Code-drawn teaching diagrams, one per unit. Ink line work with the
 * highlighter accent on the one thing each diagram is about.
 */
/*
 * Line and label styles for the drawings. Colour, caps and joins come from
 * classes in globals.css (.ink, .fnt, .lb, .lm), and the labels' font, size
 * and weight from the drawing's own svg (.dwg), so the page doesn't repeat them
 * on every element, in its markup and again in its inlined data. A class beats
 * an attribute, so an element that needs another fill, stroke, cap or join
 * than its class gives sets it without the class; widths, dashes, font sizes
 * and anchors given as attributes still apply.
 */
export const ink = { className: "ink", strokeWidth: 1.6 };
export const faint = { className: "fnt", strokeWidth: 1, strokeDasharray: "3 4" };
export const label = { className: "lb" };
export const labelMuted = { className: "lm" };
export const marker = { fill: "var(--marker)" };

export function Arrow({ x1, y1, x2, y2, accent = false, width = 1.8 }: { x1: number; y1: number; x2: number; y2: number; accent?: boolean; width?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 8;
  const r = (v: number) => Math.round(v * 10) / 10;
  const p1 = [r(x2 - h * Math.cos(a - 0.45)), r(y2 - h * Math.sin(a - 0.45))];
  const p2 = [r(x2 - h * Math.cos(a + 0.45)), r(y2 - h * Math.sin(a + 0.45))];
  return (
    <g>
      {accent && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--marker)" strokeWidth={width + 7} strokeLinecap="round" />}
      <line x1={x1} y1={y1} x2={x2} y2={y2} className="ink" strokeWidth={width} />
      <path d={`M${p1[0]},${p1[1]} L${x2},${y2} L${p2[0]},${p2[1]}`} className="ink" strokeWidth={width} />
    </g>
  );
}

function Tools() {
  const x0 = 34;
  const cm = 42;
  const ticks = [];
  for (let i = 0; i <= 60; i++) {
    const x = x0 + (i * cm) / 10;
    const h = i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6;
    ticks.push(<line key={i} x1={x} y1={128} x2={x} y2={128 + h} stroke="var(--ink)" strokeWidth={i % 10 === 0 ? 1.4 : 0.9} />);
  }
  return (
    <>
      <rect x={x0} y={86} width={5.5 * cm} height={34} rx={4} style={marker} />
      <rect x={x0} y={86} width={5.5 * cm} height={34} rx={4} {...ink} strokeWidth={1.2} />
      <rect x={x0 - 12} y={124} width={6 * cm + 24} height={46} rx={4} {...ink} strokeWidth={1.2} />
      {ticks}
      {[0, 1, 2, 3, 4, 5, 6].map((n) => (
        <text key={n} x={x0 + n * cm} y={162} textAnchor="middle" {...labelMuted} fontSize={10}>
          {n}
        </text>
      ))}
      <line x1={x0 + 5.5 * cm} y1={70} x2={x0 + 5.5 * cm} y2={128} {...faint} />
      <text x={x0 + 5.5 * cm} y={60} textAnchor="middle" {...label}>
        5.50 ± 0.05 cm
      </text>
    </>
  );
}

function Motion() {
  return (
    <>
      <path d="M48 164 L48 38" {...ink} />
      <path d="M48 164 L290 164" {...ink} />
      <polygon points="48,164 168,74 168,164" style={marker} opacity={0.85} />
      <path d="M48 164 L168 74 L280 74" {...ink} strokeWidth={2.2} />
      <line x1={168} y1={74} x2={168} y2={164} {...faint} />
      <text x={36} y={44} textAnchor="end" {...labelMuted}>v</text>
      <text x={290} y={182} textAnchor="end" {...labelMuted}>t</text>
      <text x={84} y={98} {...label} transform="rotate(-36 84 98)">slope = a</text>
      <text x={128} y={150} textAnchor="middle" {...label}>area = d</text>
      <text x={224} y={64} textAnchor="middle" {...labelMuted}>constant v</text>
    </>
  );
}

function Falling() {
  const pts = Array.from({ length: 7 }, (_, k) => [70 + 34 * k, 44 + 3.3 * k * k]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  return (
    <>
      <path d="M20 44 L70 44 L70 178" {...ink} />
      <path d="M20 178 L300 178" {...ink} />
      <path d={d} {...faint} strokeDasharray="2 5" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <line x1={x} y1={y} x2={x} y2={178} stroke="var(--rule)" strokeWidth={1} />
          <circle cx={x} cy={y} r={i === pts.length - 1 ? 7 : 5} style={i === pts.length - 1 ? marker : { fill: "var(--ink)" }} stroke="var(--ink)" strokeWidth={1.4} />
        </g>
      ))}
      <Arrow x1={70} y1={30} x2={118} y2={30} />
      <text x={124} y={34} {...label}>v<tspan baselineShift="sub" fontSize={9}>x</tspan> stays the same</text>
      <text x={302} y={72} textAnchor="end" {...labelMuted}>falls 5, 20, 45 m…</text>
    </>
  );
}

function Newton() {
  return (
    <>
      <path d="M30 150 L290 150" {...ink} />
      <rect x={124} y={98} width={72} height={52} rx={4} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.6} />
      <Arrow x1={196} y1={124} x2={278} y2={124} accent />
      <Arrow x1={124} y1={124} x2={78} y2={124} />
      <Arrow x1={160} y1={98} x2={160} y2={40} />
      <Arrow x1={160} y1={150} x2={160} y2={190} />
      <text x={244} y={112} {...label}>F</text>
      <text x={86} y={112} {...label}>f</text>
      <text x={170} y={52} {...label}>N</text>
      <text x={170} y={186} {...label}>W = mg</text>
      <text x={238} y={44} textAnchor="middle" {...labelMuted}>F − f = ma</text>
    </>
  );
}

function Circular() {
  const cx = 150;
  const cy = 104;
  const r = 66;
  const a = -0.62;
  const bx = cx + r * Math.cos(a);
  const by = cy + r * Math.sin(a);
  const tx = -Math.sin(a);
  const ty = Math.cos(a);
  return (
    <>
      <circle cx={cx} cy={cy} r={r} {...ink} />
      <circle cx={cx} cy={cy} r={2.5} fill="var(--ink)" />
      <line x1={bx + tx * -70} y1={by + ty * -70} x2={bx + tx * -150} y2={by + ty * -150} {...faint} />
      <Arrow x1={bx} y1={by} x2={bx + tx * -62} y2={by + ty * -62} />
      <Arrow x1={bx} y1={by} x2={bx + (cx - bx) * 0.62} y2={by + (cy - by) * 0.62} accent />
      <circle cx={bx} cy={by} r={8} fill="var(--ink)" />
      <text x={bx + tx * -62 + 6} y={by + ty * -62 - 4} {...label}>v</text>
      <text x={cx + 8} y={cy + 30} {...label}>F<tspan baselineShift="sub" fontSize={9}>c</tspan> toward center</text>
      <text x={290} y={186} textAnchor="end" {...labelMuted}>string breaks: tangent</text>
    </>
  );
}

function Energy() {
  const px = 160;
  const py = 26;
  const L = 130;
  const pos = [-0.62, 0, 0.62];
  return (
    <>
      <path d="M110 26 L210 26" {...ink} />
      <path d={`M${px + L * Math.sin(-0.62)},${py + L * Math.cos(-0.62)} A ${L} ${L} 0 0 0 ${px + L * Math.sin(0.62)},${py + L * Math.cos(0.62)}`} {...faint} />
      {pos.map((t, i) => {
        const bx = px + L * Math.sin(t);
        const by = py + L * Math.cos(t);
        const main = i === 1;
        return (
          <g key={i} opacity={main ? 1 : 0.55}>
            <line x1={px} y1={py} x2={bx} y2={by} stroke="var(--ink)" strokeWidth={1.2} />
            <circle cx={bx} cy={by} r={main ? 11 : 9} style={main ? marker : { fill: "var(--sheet)" }} stroke="var(--ink)" strokeWidth={1.6} />
          </g>
        );
      })}
      <text x={px + L * Math.sin(-0.62) - 16} y={py + L * Math.cos(-0.62) + 4} textAnchor="end" {...label}>max PE</text>
      <text x={px + L * Math.sin(0.62) + 16} y={py + L * Math.cos(0.62) + 4} {...label}>max PE</text>
      <text x={px} y={py + L + 30} textAnchor="middle" {...label}>max KE</text>
    </>
  );
}

function Momentum() {
  const cart = (x: number, w: number, accent: boolean) => (
    <g>
      <rect x={x} y={100} width={w} height={40} rx={6} style={accent ? marker : { fill: "var(--sheet)" }} stroke="var(--ink)" strokeWidth={1.6} />
      <circle cx={x + 14} cy={146} r={6} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
      <circle cx={x + w - 14} cy={146} r={6} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
    </g>
  );
  return (
    <>
      <path d="M20 152 L300 152" {...ink} />
      {cart(52, 84, true)}
      {cart(196, 60, false)}
      <Arrow x1={70} y1={80} x2={140} y2={80} />
      <Arrow x1={238} y1={80} x2={204} y2={80} />
      <text x={94} y={70} textAnchor="middle" {...label}>p = mv</text>
      <text x={226} y={70} textAnchor="middle" {...label}>−p</text>
      <text x={160} y={186} textAnchor="middle" {...labelMuted}>total p before = total p after</text>
    </>
  );
}

function Review() {
  const lines = ["v_f = v_i + at", "d = v_i t + ½at²", "v_f² = v_i² + 2ad", "F_net = ma", "KE = ½mv²", "p = mv"];
  return (
    <>
      <rect x={70} y={18} width={180} height={168} rx={6} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
      {lines.map((l, i) => {
        const y = 48 + i * 24;
        const hit = i === 2;
        return (
          <g key={l}>
            {hit && <rect x={84} y={y - 15} width={124} height={21} rx={3} style={marker} />}
            <text x={92} y={y} fontSize={13} fontWeight={hit ? 600 : 480} fill={hit ? "var(--ink)" : "var(--graphite)"}>
              {l.split(/(_[a-z]+)/).map((part, j) =>
                part.startsWith("_") ? (
                  <tspan key={j} baselineShift="sub" fontSize={9}>
                    {part.slice(1)}
                  </tspan>
                ) : (
                  <tspan key={j}>{part}</tspan>
                ),
              )}
            </text>
          </g>
        );
      })}
      <Arrow x1={286} y1={98} x2={216} y2={98} />
    </>
  );
}

const figures: Record<string, () => React.JSX.Element> = {
  review: Review,
  "tools-of-physics": Tools,
  "describing-motion": Motion,
  "falling-objects": Falling,
  "newtons-laws": Newton,
  "circular-motion": Circular,
  "work-energy-power": Energy,
  momentum: Momentum,
};

export function UnitFigure({ slug, title }: { slug: string; title: string }) {
  const Fig = figures[slug];
  if (!Fig) return null;
  return (
    <svg className="dwg" viewBox="0 0 320 200" role="img" aria-label={`Diagram for ${title}`} preserveAspectRatio="xMidYMid meet">
      <Fig />
    </svg>
  );
}
