import { Fragment, type ReactNode } from "react";
import type { Example, Practice } from "@/content/types";
import { LIVE, spokenAnswer, type Live } from "@/content/live";
import { MathLine, Rich } from "./Tex";
import { LiveAnnounce } from "./LiveAnnounce";
import { Disclosure } from "./Disclosure";
import { ExampleGate } from "./TryFirst";
import { ExampleReadMark } from "./Progress";
import { ExampleFigure, hasExampleFigure } from "./ExampleFigure";

/**
 * One part of an example across a live example's values. A part that is the
 * same for every value is rendered once; one that changes is rendered once per
 * value, and CSS shows the version for the value picked (globals.css, "Live
 * examples"). Without a live example there is one version and nothing to pick.
 */
function vary(parts: string[], base: number, render: (s: string) => ReactNode, Tag: "div" | "span" = "div") {
  if (parts.every((p) => p === parts[0])) return render(parts[0]);
  return parts.map((p, i) => (
    <Tag key={i} className="live-var" data-v={i} data-base={i === base ? "" : undefined}>
      {render(p)}
    </Tag>
  ));
}

/**
 * A worked example laid out the way the class solves problems:
 * givens, unknown, equation, substitution, answer. One example per unit is
 * live (src/content/live.ts): a row of values at the top of its steps redoes
 * the prompt, drawing, givens, work and answer for the value picked.
 */
export function WorkedExample({ ex, index, slug }: { ex: Example; index: number; slug?: string }) {
  const live = LIVE[ex.id];
  const all: Example[] = live ? live.values.map((v) => ({ ...ex, ...live.build(v) })) : [ex];
  const base = live ? live.values.indexOf(live.base) : 0;
  const V = (pick: (e: Example) => string, render: (s: string) => ReactNode, Tag?: "div" | "span") =>
    vary(all.map(pick), base, render, Tag);
  const drawn = hasExampleFigure(ex.id);
  return (
    <article className={live ? "example is-live" : "example"} id={`ex-${ex.id}`} aria-labelledby={`ex-${ex.id}-title`}>
      <header className={drawn ? "example-head has-fig" : "example-head"}>
        <div className="example-num-col">
          <span className="num muted example-num" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          {slug && <ExampleReadMark slug={slug} id={ex.id} />}
        </div>
        <div style={{ display: "grid", gap: 10, minWidth: 0, alignContent: "start" }}>
          <h3 id={`ex-${ex.id}-title`} className="t-h3">
            <span className="visually-hidden">Example {index + 1}: </span>
            <Rich text={ex.title} />
          </h3>
          {V((e) => e.prompt, (s) => <Rich as="p" text={s} className="prose-measure" />)}
        </div>
        {live && drawn ? (
          live.values.map((v, i) => (
            <div key={v} className="live-var" data-v={i} data-base={i === base ? "" : undefined}>
              <ExampleFigure id={ex.id} v={v} />
            </div>
          ))
        ) : (
          <ExampleFigure id={ex.id} />
        )}
      </header>
      <ol className="example-steps">
        {live && <LiveStep id={ex.id} live={live} base={base} drawn={drawn} answers={all.map((e) => spokenAnswer(e.answer))} />}
        {ex.given && (
          <Step label="Given">
            <ul className="given-list">
              {ex.given.map((_, gi) => (
                <li key={gi}>{V((e) => e.given![gi], (s) => <Rich text={s} />, "span")}</li>
              ))}
            </ul>
          </Step>
        )}
        {ex.find && (
          <Step label="Find">
            <Rich text={ex.find} />
          </Step>
        )}
        {ex.equation && (
          <Step label="Equation">
            <div style={{ display: "grid", gap: 8 }}>
              {V((e) => e.equation!, (s) => <MathLine tex={s} />)}
              {ex.why && <Rich as="p" text={ex.why} className="muted prose-measure" />}
            </div>
          </Step>
        )}
        {!ex.equation && ex.why && (
          <Step label="Approach">
            <Rich as="p" text={ex.why} className="prose-measure" />
          </Step>
        )}
        <ExampleGate />
        <Step label="Work" hideable focusTarget>
          <div className="work-lines">
            {ex.work.map((_, wi) => (
              <Fragment key={wi}>{V((e) => e.work[wi], (s) => <MathLine tex={s} />)}</Fragment>
            ))}
          </div>
        </Step>
        <Step label="Answer" hideable>
          <p style={{ margin: 0, fontSize: "1.15rem" }}>
            <span className="marker">{V((e) => e.answer, (s) => <Rich text={s} />, "span")}</span>
          </p>
          {ex.note && V((e) => e.note!, (s) => <Rich as="p" text={s} className="muted prose-measure" />)}
        </Step>
      </ol>
    </article>
  );
}

/**
 * The live example's control: a radio group of values. It works with no
 * JavaScript (the picked radio drives CSS); LiveAnnounce only says the new
 * answer and marks what changed.
 */
function LiveStep({ id, live, base, drawn, answers }: { id: string; live: Live; base: number; drawn: boolean; answers: string[] }) {
  return (
    <li className="example-step live-step">
      <div className="example-step-label" aria-hidden="true">
        Try it
      </div>
      <fieldset className="live-ctl">
        <legend>
          <Rich text={live.ask} />
          <span className="muted">{drawn ? ": the drawing, work and answer follow." : ": the work and answer follow."}</span>
        </legend>
        <div className="live-pills">
          {live.values.map((v, i) => (
            <label key={v} className="live-pill">
              <input className="live-in" type="radio" name={`live-${id}`} value={v} data-i={i} data-base={i === base ? "" : undefined} defaultChecked={i === base} />
              <span>{live.pill(v)}</span>
            </label>
          ))}
        </div>
        <LiveAnnounce answers={answers} />
      </fieldset>
    </li>
  );
}

function Step({
  label,
  children,
  hideable,
  focusTarget,
}: {
  label: string;
  children: React.ReactNode;
  hideable?: boolean;
  focusTarget?: boolean;
}) {
  return (
    <li className={hideable ? "example-step step-hideable" : "example-step"} tabIndex={focusTarget ? -1 : undefined}>
      <div className="example-step-label">{label}</div>
      <div style={{ minWidth: 0, display: "grid", gap: 8 }}>{children}</div>
    </li>
  );
}

/**
 * A practice problem: question visible, worked solution behind a button.
 * With `fig`, its setup drawing sits beside the question when the card is
 * wide enough (a container query in globals.css) and under it otherwise. Beside
 * it, the button follows the question straight away rather than waiting under
 * the drawing, and the opened solution spans the card under both.
 */
export function PracticeItem({ p, index, tag, fig }: { p: Practice; index: number; tag?: string; fig?: string }) {
  const head = (
    <>
      {tag && <p className="t-small" style={{ margin: 0 }}>{tag}</p>}
      <Rich as="p" text={p.q} className="prose-measure" />
    </>
  );
  const drawn = fig !== undefined && hasExampleFigure(fig);
  const solution = (
    <Disclosure context={`for problem ${index + 1}`} className={drawn ? "practice-disc" : undefined}>
      <div style={{ display: "grid", gap: 12, padding: "18px 20px", background: "var(--sheet)", border: "1px solid var(--rule)", borderRadius: "var(--radius-sm)" }}>
        <div className="work-lines">
          {p.work.map((w, i) => (
            <MathLine key={i} tex={w} />
          ))}
        </div>
        <p style={{ margin: 0 }}>
          <span className="marker">
            <Rich text={p.answer} />
          </span>
        </p>
        {p.note && <Rich as="p" text={p.note} className="muted" />}
      </div>
    </Disclosure>
  );
  return (
    <li style={{ display: "grid", gridTemplateColumns: "3rem 1fr", gap: "0 12px", padding: "28px 0", borderTop: "1px solid var(--rule)" }}>
      <span className="num muted" style={{ fontSize: "1.05rem", paddingTop: 2 }}>
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className={drawn ? "practice-body" : undefined} style={{ display: "grid", gap: 14, minWidth: 0 }}>
        {drawn ? (
          <div className="practice-head">
            <div className="practice-q" style={{ display: "grid", gap: 14, minWidth: 0, alignContent: "start" }}>
              {head}
            </div>
            <ExampleFigure id={fig} />
            {solution}
          </div>
        ) : (
          <>
            {head}
            {solution}
          </>
        )}
      </div>
    </li>
  );
}
