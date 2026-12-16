import Link from "next/link";
import { brand } from "@/brand";
import { totals, units } from "@/content/units";
import { method } from "@/content/review";
import { PageFrame } from "@/components/PageFrame";
import { HeroStage } from "@/components/hero/HeroStage";
import { Magnetic } from "@/components/Magnetic";
import { CountUp } from "@/components/CountUp";
import { Reveal } from "@/components/Reveal";
import { UnitCard } from "@/components/UnitCard";
import { CardProgress, ResumeLine } from "@/components/Progress";
import { UnitFigure } from "@/components/UnitFigure";
import { Rich } from "@/components/Tex";
import { conventions } from "@/content/conventions";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const stats = [
  { value: totals.units, label: "units, from measurement to momentum" },
  { value: totals.examples, label: "worked examples, every step shown" },
  { value: totals.practice, label: "practice problems with full solutions" },
  { value: totals.checks, label: "quick checks on the ideas" },
];



export default function Home() {
  return (
    <PageFrame>
      {/* Hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap" style={{ display: "grid", gap: "clamp(28px, 4vw, 56px)" }}>
          {/* Fixed breaks, so the fallback font wraps like Archivo and the page does not jump
              when the font arrives: three lines on phones, two from 640px up. */}
          <h1 id="hero-title" className="t-hero">
            <span className="enter" style={{ display: "inline-block", ["--i" as string]: 0 }}>First-semester&nbsp;</span>
            <br className="sm:hidden" />
            <span className="enter" style={{ display: "inline-block", ["--i" as string]: 1 }}>physics,</span>
            <br />{" "}
            <span className="enter" style={{ display: "inline-block", ["--i" as string]: 2 }}>worked out.</span>
          </h1>
        <div className="hero-grid">
          <div style={{ display: "grid", gap: 28, alignContent: "center", height: "100%" }}>
            <div className="enter" style={{ ["--i" as string]: 3 }}>
              <Rich
                as="p"
                className="t-lede"
                text={
                  `The final gives you the formula sheet. This guide is about using it: ${totals.examples} worked examples across seven units, each solved the way your class does, with ` +
                  String.raw`$g = 10 \text{ m/s}^2$.`
                }
              />
            </div>
            <div className="enter" style={{ ["--i" as string]: 4, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
              <Magnetic>
                <Link href={`/units/${units[0].slug}`} className="btn" prefetch={true}>
                  Start with unit 00
                </Link>
              </Magnetic>
              <Link href="/review" className="btn btn-ghost">
                Go to final review
              </Link>
            </div>
          </div>
          <div className="enter" style={{ ["--i" as string]: 2 }}>
            <HeroStage units={units.map((u) => ({ slug: u.slug, number: u.number, title: u.title }))} />
          </div>
        </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="What's inside" className="wrap" style={{ paddingBottom: "clamp(56px, 8vw, 112px)" }}>
        <div className="stats">
          {stats.map((s) => (
            <div key={s.label}>
              <CountUp value={s.value} className="stat-value" />
              <p className="t-small" style={{ margin: "12px 0 0", maxWidth: 200 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Units */}
      <section id="units" className="section" style={{ paddingTop: 0, scrollMarginTop: 80 }} aria-labelledby="units-title">
        <div className="wrap" style={{ display: "grid", gap: "clamp(32px, 5vw, 56px)" }}>
          <Reveal className="two-col" >
            <h2 id="units-title" className="t-h2">Seven units, in class order</h2>
            <div style={{ display: "grid", gap: 20, alignSelf: "end" }}>
              <p className="t-lede muted" style={{ margin: 0 }}>
                Each unit opens with the ideas in plain words, then shows them at work: examples solved line by line, the
                traps that cost points, and practice you can check yourself.
              </p>
              <ResumeLine units={units.map((u) => ({ slug: u.slug, number: u.number, ids: u.examples.map((ex) => ex.id) }))} />
            </div>
          </Reveal>
          <ul className="unit-grid">
            {units.map((u, i) => (
              <Reveal as="li" key={u.slug} delay={(i % 3) * 0.06}>
                <UnitCard
                  slug={u.slug}
                  number={u.number}
                  title={u.title}
                  summary={<Rich text={u.short} />}
                  figure={<UnitFigure slug={u.slug} title={u.title} />}
                  counts={
                    <CardProgress
                      slug={u.slug}
                      ids={u.examples.map((ex) => ex.id)}
                      fallback={`${u.examples.length} examples, ${u.practice.length} practice problems`}
                    />
                  }
                />
              </Reveal>
            ))}
            <Reveal as="li" delay={0.18}>
              <UnitCard
                slug="review"
                href="/review"
                number={
                  <svg width="0.8em" height="0.8em" viewBox="0 0 14 14" aria-label="Review" role="img" style={{ verticalAlign: "-0.05em" }}>
                    <path d="M1.5 7H12m-4.5-4.5L12 7l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                }
                title="Final review"
                summary="Ten pick-the-equation questions and six problems that mix units, the way the final does."
                figure={<UnitFigure slug="review" title="Final review" />}
                counts={"10 drill questions, 6 mixed problems"}
              />
            </Reveal>
          </ul>
        </div>
      </section>

      {/* Method + conventions */}
      <section className="section" style={{ background: "var(--sheet)", borderBlock: "1px solid var(--rule)" }} aria-labelledby="method-title">
        <div className="wrap two-col">
          <Reveal>
            <div style={{ display: "grid", gap: 20, position: "sticky", top: 112 }}>
              <h2 id="method-title" className="t-h2">How to work any problem</h2>
              <p className="muted prose-measure" style={{ margin: 0 }}>
                Five steps from the class slides. Every example in this guide follows them, so by the final they should feel
                automatic.
              </p>
            </div>
          </Reveal>
          <div style={{ display: "grid", gap: 56 }}>
            <Reveal>
              <ol className="method-list">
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
            <Reveal>
              <div style={{ display: "grid", gap: 20 }}>
                <h3 className="t-h3">Class conventions</h3>
                <dl style={{ margin: 0, display: "grid", gap: 0 }}>
                  {conventions.map((c) => (
                    <div key={c.term} style={{ display: "grid", gridTemplateColumns: "8.5rem 1fr", gap: 16, padding: "14px 0", borderTop: "1px solid var(--rule)" }}>
                      <dt className="t-ui" style={{ paddingTop: 3 }}>{c.term}</dt>
                      <dd style={{ margin: 0 }}>
                        <Rich text={c.body} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Close */}
      <section className="section" aria-labelledby="close-title">
        <div className="wrap" style={{ display: "grid", gap: 32, justifyItems: "start" }}>
          <Reveal>
            <h2 id="close-title" className="t-h1" style={{ maxWidth: "13em" }}>
              The formulas are given. Picking the right one is the test.
            </h2>
          </Reveal>
          <Reveal delay={0.06}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
              <Magnetic>
                <Link href="/review" className="btn">
                  Practice picking equations
                </Link>
              </Magnetic>
              <p className="muted" style={{ margin: 0 }}>{brand.tagline}</p>
            </div>
          </Reveal>
        </div>
      </section>
    </PageFrame>
  );
}
