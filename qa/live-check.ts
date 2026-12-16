// Each live example, built at its own value, must match units.ts exactly; then every value's
// version is printed for a read-through. Run: node qa/live-check.ts [--all]
import { units } from "../src/content/units.ts";
import { LIVE, spokenAnswer } from "../src/content/live.ts";

let bad = 0;
const perUnit = new Map<string, string[]>();
for (const [id, live] of Object.entries(LIVE)) {
  const unit = units.find((u) => u.examples.some((e) => e.id === id));
  const ex = unit?.examples.find((e) => e.id === id);
  if (!unit || !ex) { console.log(`MISSING example ${id}`); bad++; continue; }
  perUnit.set(unit.number, [...(perUnit.get(unit.number) ?? []), id]);
  if (!live.values.includes(live.base)) { console.log(`${id}: base ${live.base} not in values`); bad++; }
  const at = live.build(live.base);
  for (const [k, v] of Object.entries(at)) {
    const want = JSON.stringify((ex as Record<string, unknown>)[k]);
    if (JSON.stringify(v) !== want) { console.log(`${id}.${k} differs at base\n  built ${JSON.stringify(v)}\n  units ${want}`); bad++; }
  }
  for (const v of live.values) {
    const b = live.build(v);
    for (const k of ["given", "work"] as const) {
      if (b[k] && ex[k] && b[k]!.length !== ex[k]!.length) { console.log(`${id}@${v}: ${k} has ${b[k]!.length} lines, units has ${ex[k]!.length}`); bad++; }
    }
    if (process.argv.includes("--all")) {
      console.log(`\n${id} @ ${live.pill(v)}${v === live.base ? " (base)" : ""}\n  ${b.prompt}\n  given: ${(b.given ?? []).join(" | ")}${b.equation ? `\n  eq: ${b.equation}` : ""}\n  ${(b.work ?? []).join("\n  ")}\n  answer: ${b.answer}\n  says: ${spokenAnswer(b.answer ?? "")}${b.note ? `\n  note: ${b.note}` : ""}`);
    }
  }
}
console.log(`\nunits covered: ${[...perUnit.keys()].sort().join(", ")} (${[...perUnit.values()].map((v) => v.join("+")).join(", ")})`);
console.log(bad ? `${bad} problem(s)` : "all live examples match units.ts at their base value");
process.exit(bad ? 1 : 0);
