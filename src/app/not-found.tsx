import Link from "next/link";
import type { Metadata } from "next";
import { units } from "@/content/units";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap" style={{ paddingBlock: "clamp(64px, 10vw, 140px)" }} aria-labelledby="nf-title">
      <div style={{ display: "grid", gap: 28, maxWidth: 760 }}>
        <h1 id="nf-title" className="t-h1">
          Nothing on this page.
        </h1>
        <p className="t-lede" style={{ margin: 0 }}>
          The link may be old or mistyped. Every unit and the final review are one click away.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link href="/#units" className="btn">
            All units
          </Link>
          <Link href="/review" className="btn btn-ghost">
            Final review
          </Link>
        </div>
        <ul style={{ margin: "12px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 0 }}>
          {units.map((u) => (
            <li key={u.slug} style={{ borderTop: "1px solid var(--rule)" }}>
              <Link href={`/units/${u.slug}`} className="t-ui link-u" style={{ display: "inline-flex", gap: 12, padding: "12px 0", minHeight: 44, alignItems: "center" }}>
                <span className="num muted">{u.number}</span>
                {u.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
