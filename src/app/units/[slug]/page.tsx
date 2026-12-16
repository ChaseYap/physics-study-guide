import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import type { Metadata } from "next";
import { getUnit, unitNeighbors, units } from "@/content/units";
import { PageFrame } from "@/components/PageFrame";
import { Reveal } from "@/components/Reveal";
import { Rich } from "@/components/Tex";
import { UnitFigure } from "@/components/UnitFigure";
import { SectionTabs } from "@/components/SectionTabs";
import { PracticeItem, WorkedExample } from "@/components/WorkedExample";
import { Disclosure } from "@/components/Disclosure";
import { TryFirstSwitch } from "@/components/TryFirst";
import { ProgressTracker } from "@/components/Progress";
import { conventionsFor } from "@/content/conventions";

export function generateStaticParams() {
  return units.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: PageProps<"/units/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const unit = getUnit(slug);
  if (!unit) return {};
  return {
    title: `${unit.number} ${unit.title}`,
    description: texToPlain(unit.short),
    alternates: { canonical: `/units/${unit.slug}` },
  };
}

/** Meta descriptions are plain text: keep the math, drop the TeX markup. */
function texToPlain(s: string) {
  return s
    .replace(/\$([^$]*)\$/g, (_, tex: string) =>
      tex
        .replace(/\\text\{([^}]*)\}/g, "$1")
        .replace(/\^2/g, "²")
        .replace(/\\[a-zA-Z]+/g, "")
        .replace(/[{}]/g, ""),
    )
    .replace(/\s+/g, " ")
    .trim();
}

const sections = [
  { id: "ideas", label: "Key ideas" },
  { id: "examples", label: "Worked examples" },
  { id: "checks", label: "Quick checks" },
  { id: "traps", label: "Traps" },
  { id: "practice", label: "Practice" },
];

export default async function UnitPage({ params }: PageProps<"/units/[slug]">) {
  const { slug } = await params;
  const unit = getUnit(slug);
  if (!unit) notFound();
  const { prev, next } = unitNeighbors(slug);

  return (
    <PageFrame>
      <ProgressTracker slug={unit.slug} />
      {/* Unit hero */}
      <section className="wrap" style={{ paddingBlock: "clamp(40px, 6vw, 88px) clamp(48px, 6vw, 80px)" }} aria-labelledby="unit-title">
        <div className="hero-grid" style={{ alignItems: "end" }}>
          <div style={{ display: "grid", gap: 28 }}>
            <Link href="/#units" className="t-ui link-u muted enter" style={{ width: "fit-content", minHeight: 44, display: "inline-flex", alignItems: "center", ["--i" as string]: 0 }}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style={{ marginRight: 8 }}>
                <path d="M12.5 7H2m4.5-4.5L2 7l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              All units
            </Link>
            <ViewTransition name={`unit-${unit.slug}`} share="morph" default="none">
              <h1 id="unit-title" className="t-h1" style={{ display: "flex", flexWrap: "wrap", gap: "0 0.35em", alignItems: "baseline", width: "fit-content" }}>
                <span className="num muted" style={{ fontSize: "0.5em", letterSpacing: "-0.02em" }}>{unit.number}</span>
                <span>{unit.title}</span>
              </h1>
            </ViewTransition>
            <div className="enter" style={{ ["--i" as string]: 1 }}>
              <Rich as="p" className="t-lede" text={unit.lede} />
            </div>
          </div>
          <div className="enter" style={{ ["--i" as string]: 2 }}>
            <div className="figure" style={{ background: "var(--sheet)", border: "1px solid var(--rule)", borderRadius: "var(--radius)" }}>
              <UnitFigure slug={unit.slug} title={unit.title} />
            </div>
          </div>
        </div>

        <div className="two-col" style={{ marginTop: "clamp(48px, 6vw, 80px)", paddingTop: 32, borderTop: "1px solid var(--rule)" }}>
          <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
            <h2 className="t-h3">On the final</h2>
            <p className="t-small" style={{ margin: 0 }}>Written from: {unit.sources.join("; ")}</p>
            {conventionsFor(unit.slug).length > 0 && (
              <dl className="unit-conventions">
                <dt className="t-ui">Conventions used here</dt>
                {conventionsFor(unit.slug).map((c) => (
                  <dd key={c.key}>
                    <span className="conv-term">{c.term}</span> <Rich text={c.body} />
                  </dd>
                ))}
              </dl>
            )}
          </div>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 0 }}>
            {unit.onTheFinal.map((item, i) => (
              <li key={i} style={{ display: "grid", gridTemplateColumns: "1.75rem 1fr", padding: "12px 0", borderBottom: "1px solid var(--rule)" }}>
                <span aria-hidden="true" style={{ width: 10, height: 10, marginTop: 9, borderRadius: 2, background: "var(--ink)" }} />
                <Rich text={item} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SectionTabs sections={sections} />

      {/* Key ideas */}
      <section id="ideas" className="section" style={{ scrollMarginTop: 128 }} aria-labelledby="ideas-title">
        <div className="wrap stack-section">
          <Reveal className="stack-head">
            <h2 id="ideas-title" className="t-h2">Key ideas</h2>
          </Reveal>
          <dl className="glossary">
            {unit.ideas.map((idea) => (
              // The Reveal div is the dt/dd group itself: a <dl> allows one div level, not two.
              <Reveal key={idea.term} className="idea-row">
                <dt className="t-h3">
                  <Rich text={idea.term} />
                </dt>
                <dd style={{ margin: 0 }}>
                  <Rich as="p" text={idea.body} className="prose-measure" />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* Worked examples */}
      <section id="examples" className="section" style={{ background: "var(--paper)", paddingTop: 0, scrollMarginTop: 128 }} aria-labelledby="examples-title">
        <div className="wrap stack-section">
          <Reveal className="stack-head">
            <h2 id="examples-title" className="t-h2">Worked examples</h2>
            <p className="muted prose-measure" style={{ margin: 0 }}>
              Try each one before you read the solution, then check every line, not just the answer. Turn on Try first
              and the work stays hidden until you ask for it.
            </p>
            <TryFirstSwitch />
          </Reveal>
          <div style={{ display: "grid", gap: 28 }}>
            {unit.examples.map((ex, i) => (
              <Reveal key={ex.id}>
                <WorkedExample ex={ex} index={i} slug={unit.slug} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Checks */}
      <section id="checks" className="section" style={{ background: "var(--sheet)", borderBlock: "1px solid var(--rule)", scrollMarginTop: 128 }} aria-labelledby="checks-title">
        <div className="wrap two-col">
          <Reveal>
            <div style={{ display: "grid", gap: 16, position: "sticky", top: 150 }}>
              <h2 id="checks-title" className="t-h2">Quick checks</h2>
              <p className="muted" style={{ margin: 0 }}>No calculator needed. Answer out loud, then check.</p>
            </div>
          </Reveal>
          <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {unit.checks.map((c, i) => (
              <li key={i} style={{ display: "grid", gap: 14, padding: "26px 0", borderTop: "1px solid var(--rule)" }}>
                <Rich as="p" text={c.q} className="prose-measure" />
                <Disclosure showLabel="Show answer" hideLabel="Hide answer" context={`for check ${i + 1}`}>
                  <Rich as="p" text={c.a} className="prose-measure" />
                </Disclosure>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Traps */}
      <section id="traps" className="section" style={{ scrollMarginTop: 128 }} aria-labelledby="traps-title">
        <div className="wrap stack-section">
          <Reveal className="stack-head">
            <h2 id="traps-title" className="t-h2">Traps that cost points</h2>
          </Reveal>
          <ul className="trap-list">
            {unit.traps.map((t, i) => (
              <Reveal as="li" key={i}>
                <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M2 2l10 10M12 2L2 12" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <Rich as="p" text={t} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Practice */}
      <section id="practice" className="section" style={{ paddingTop: 0, scrollMarginTop: 128 }} aria-labelledby="practice-title">
        <div className="wrap two-col">
          <Reveal>
            <div style={{ display: "grid", gap: 16, position: "sticky", top: 150 }}>
              <h2 id="practice-title" className="t-h2">Practice</h2>
              <p className="muted" style={{ margin: 0 }}>
                Solve on paper first. Each solution shows the work, so you can find the exact line where yours went wrong.
              </p>
            </div>
          </Reveal>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", borderBottom: "1px solid var(--rule)" }}>
            {unit.practice.map((p, i) => (
              <PracticeItem key={i} p={p} index={i} />
            ))}
          </ol>
        </div>
      </section>

      {/* Next / previous */}
      <nav aria-label="More units" className="wrap" style={{ paddingBottom: "clamp(64px, 8vw, 120px)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
          {prev ? (
            <Link href={`/units/${prev.slug}`} prefetch={true} className="unit-card" style={{ gridTemplateRows: "auto auto", minHeight: 0 }}>
              <span className="t-small">Previous unit</span>
              <span className="t-h3"><span className="num muted" style={{ marginRight: 12 }}>{prev.number}</span>{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/units/${next.slug}`} prefetch={true} className="unit-card" style={{ gridTemplateRows: "auto auto", minHeight: 0, textAlign: "right" }}>
              <span className="t-small">Next unit</span>
              <span className="t-h3"><span className="num muted" style={{ marginRight: 12 }}>{next.number}</span>{next.title}</span>
            </Link>
          ) : (
            <Link href="/review" className="unit-card" style={{ gridTemplateRows: "auto auto", minHeight: 0, textAlign: "right" }}>
              <span className="t-small">You&apos;ve finished the units</span>
              <span className="t-h3">Final review</span>
            </Link>
          )}
        </div>
      </nav>
    </PageFrame>
  );
}
