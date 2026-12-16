"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { brand } from "@/brand";
import { EASE } from "@/lib/motion-prefs";

const items = [
  { href: brand.links.home, label: "Overview", match: (p: string) => p === "/", hideOnSmall: true },
  { href: brand.links.units, label: "Units", match: (p: string) => p.startsWith("/units"), hideOnSmall: false },
  { href: brand.links.review, label: "Final review", match: (p: string) => p.startsWith("/review"), hideOnSmall: false },
];

export function SiteHeader() {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      el.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // On a phone the name stacks after its first word, so it fits beside the menu.
  const [first, ...more] = brand.name.split(" ");
  const rest = more.join(" ");
  return (
    <header ref={ref} className="site-header" data-scrolled="false">
      <div className="wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <Link href="/" className="wordmark" aria-label={`${brand.name}, home`}>
          {first} <span className="wordmark-rest">{rest}</span>
        </Link>
        <nav aria-label="Main">
          <ul style={{ display: "flex", gap: 2, listStyle: "none", margin: 0, padding: 0, isolation: "isolate" }}>
            {items.map((item) => {
              const active = item.match(pathname);
              return (
                <li key={item.label} className={item.hideOnSmall ? "max-sm:hidden" : undefined}>
                  <Link
                    href={item.href}
                    className="nav-item t-ui"
                    data-active={active}
                    aria-current={active && !item.href.includes("#") ? "page" : undefined}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="nav-pill"
                        transition={{ duration: 0.28, ease: EASE }}
                      />
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
