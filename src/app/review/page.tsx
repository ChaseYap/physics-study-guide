import type { Metadata } from "next";
import { ViewTransition } from "react";
import { drills, method, mixed } from "@/content/review";
import { PageFrame } from "@/components/PageFrame";
import { Reveal } from "@/components/Reveal";
import { Rich, richToHtml, texToHtml, texToSpoken } from "@/components/Tex";
import { EquationDrill, type DrillItem } from "@/components/EquationDrill";
import { PracticeItem } from "@/components/WorkedExample";
import { ProgressTracker } from "@/components/Progress";

export const metadata: Metadata = {
  title: "Final review",
  description: "Pick-the-equation drill and mixed multi-step problems for the first-semester physics final.",
  alternates: { canonical: "/review" },
};

/** "Unit 02", "Units 03 and 04", "Units 00, 05 and 06". */
function unitsTag(units: string[]) {
  const u = [...units].sort();
  if (u.length === 1) return `Unit ${u[0]}`;
  return `Units ${u.slice(0, -1).join(", ")} and ${u[u.length - 1]}`;
}

export default function ReviewPage() {
  const items: DrillItem[] = drills.map((d) => ({
    id: d.id,
    unit: d.unit,
    scenarioHtml: richToHtml(d.scenario),
    choicesHtml: d.choices.map((c) => texToHtml(c)),
    choicesSpoken: d.choices.map((c) => texToSpoken(c)),
    answer: d.answer,
    reasonHtml: richToHtml(d.reason),
  }));

  return (
    <PageFrame>
      <ProgressTracker slug="review" />
      <section className="wrap" style={{ paddingBlock: "clamp(48px, 7vw, 104px) clamp(48px, 6vw, 80px)" }} aria-labelledby="review-title">
        <div style={{ display: "grid", gap: 28, maxWidth: 980 }}>
          <ViewTransition name="unit-review" share="morph" default="none">
            <h1 id="review-title" className="t-h1" style={{ width: "fit-content" }}>
              Final review
            </h1>
          </ViewTransition>
          <div className="enter" style={{ ["--i" as string]: 1 }}>
            <p className="t-lede" style={{ margin: 0 }}>
              On the final, every equation is on the sheet in front of you. What&apos;s tested is reading a situation and
              knowing which one fits. Start with the drill, then work the mixed problems, which cross units the way exam
              questions do.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="drill-title">
        <div className="wrap drill-stage">
          <Reveal className="stack-head stack-head-center">
            <h2 id="drill-title" className="t-h2">Pick the equation</h2>
            <p className="muted" style={{ margin: 0 }}>
              Ten situations from all seven units. Choose before you calculate anything.
            </p>
          </Reveal>
          <Reveal>
            <EquationDrill items={items} />
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ background: "var(--sheet)", borderBlock: "1px solid var(--rule)" }} aria-labelledby="mixed-title">
        <div className="wrap two-col">
          <Reveal>
            <div style={{ display: "grid", gap: 16, position: "sticky", top: 112 }}>
              <h2 id="mixed-title" className="t-h2">Mixed problems</h2>
              <p className="muted" style={{ margin: 0 }}>
                Each one needs two or three units at once. Write the givens first; the plan usually falls out of them.
              </p>
            </div>
          </Reveal>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", borderBottom: "1px solid var(--rule)" }}>
            {mixed.map((p, i) => (
              <PracticeItem key={i} p={p} index={i} tag={unitsTag(p.units)} fig={p.fig} />
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-title">
        <div className="wrap stack-section">
          <Reveal className="stack-head">
            <h2 id="steps-title" className="t-h2">On exam day</h2>
          </Reveal>
          <Reveal>
            <ol className="method-list method-strip">
              {method.map((m, i) => (
                <li key={m.step}>
                  <span className="num muted" style={{ paddingTop: 4 }}>{String(i + 1).padStart(2, "0")}</span>
                  <div style={{ display: "grid", gap: 6 }}>
                    <h3 className="t-h3">{m.step}</h3>
                    <Rich as="p" text={m.body} className="muted prose-measure" />
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>
    </PageFrame>
  );
}
