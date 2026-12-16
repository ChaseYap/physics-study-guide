import Link from "next/link";
import { brand } from "@/brand";
import { units } from "@/content/units";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap" style={{ display: "grid", gap: 40 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 32 }}>
          <div style={{ maxWidth: 420 }}>
            <p className="wordmark" style={{ margin: 0 }}>{brand.name}</p>
            <p className="muted" style={{ margin: "8px 0 0" }}>{brand.tagline}</p>
          </div>
          <nav aria-label="Units">
            <ul className="t-ui" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, auto))", gap: "4px 40px", listStyle: "none", margin: 0, padding: 0 }}>
              {units.map((u) => (
                <li key={u.slug}>
                  <Link href={`/units/${u.slug}`} className="link-u" style={{ display: "inline-flex", minHeight: 36, alignItems: "center" }}>
                    <span className="num muted" style={{ marginRight: 10 }}>{u.number}</span>
                    {u.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/review" className="link-u" style={{ display: "inline-flex", minHeight: 36, alignItems: "center" }}>
                  Final review
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <hr className="hairline" />
        <p className="t-small" style={{ margin: 0, maxWidth: 720 }}>{brand.footerNote}</p>
      </div>
    </footer>
  );
}
