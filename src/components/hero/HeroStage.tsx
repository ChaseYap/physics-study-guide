"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { allowsRichMotion, hasWebGL } from "@/lib/capabilities";
import { KIT, PIECE, type Pick, type PickHow } from "./kitUnits";

/** "" on Netlify, "/physics-study-guide" on GitHub Pages (next.config.ts). */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const PhysicsScene = dynamic(() => import("./PhysicsScene"), { ssr: false, loading: () => null });

/** Catches a failure inside the 3D scene so it can't take the page down. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The hero's 3D stage. A still of the settled scene shows first (and stays,
 * for reduced motion, no WebGL or low-power devices). The live scene loads
 * lazily on top and fades in once its first frame is drawn. The bodies start
 * above the frame and are held until that moment; they take about 0.45 s to
 * fall into view, so the 280 ms fade of the still is over before they arrive
 * and the settled pile in the image never shows through the live drop.
 *
 * On a slow phone or network the scene can take several seconds to arrive,
 * and a drop that late lands while the visitor is already reading. So if it
 * is not ready within LATE_MS of the page mounting, the live scene is taken
 * down again, the still stays, and the drop waits for "Drop them again"
 * (the code is cached by then, so it starts quickly on tap).
 *
 * Every piece belongs to a unit (kitUnits). With a mouse, moving pushes and
 * resting on a piece outlines it and names its unit beside the cursor; a click
 * opens the unit. On touch, a tap outlines the piece and shows a link to its
 * unit. The key under the stage lists the same links for everyone (keyboard,
 * screen readers, the still image), and hovering one outlines its pieces.
 */
const LATE_MS = 4000;

type UnitInfo = { slug: string; number: string; title: string };

export function HeroStage({ units }: { units: UnitInfo[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [dropKey, setDropKey] = useState(0);
  const [late, setLate] = useState(false);
  const mountedAt = useRef(0);
  const asked = useRef(false);
  /** Unit of the piece under a resting mouse. */
  const [hover, setHover] = useState<string | null>(null);
  /** The piece last tapped on touch. */
  const [tap, setTap] = useState<Pick | null>(null);
  /** Unit whose key entry is hovered or focused. */
  const [keyOn, setKeyOn] = useState<string | null>(null);

  useEffect(() => {
    if (!allowsRichMotion() || !hasWebGL()) return;
    // One-time capability decision after mount (server can't know it).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobile(window.matchMedia("(max-width: 767px)").matches);
    mountedAt.current = performance.now();
    const start = () => setLive(true);
    // Let the page's first paint and hero text settle before pulling in 3D.
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(start, { timeout: 400 }) : globalThis.setTimeout(start, 120);
    return () => {
      if (idle) window.cancelIdleCallback(id as number);
      else globalThis.clearTimeout(id);
    };
  }, []);

  // The cursor reads its label when it crosses into an element; the label
  // changes here while it sits still over the canvas, so tell it to look again.
  useEffect(() => {
    window.dispatchEvent(new Event("cursor:refresh"));
  }, [hover]);

  // If the scene fails (WebGL lost, the physics engine erroring), take it
  // down for good: the still comes back and the page carries on.
  const [failed, setFailed] = useState(false);
  const onError = () => {
    setFailed(true);
    setReady(false);
    setLate(false);
    setHover(null);
    setTap(null);
  };

  const onReady = () => {
    if (!asked.current && performance.now() - mountedAt.current > LATE_MS) {
      setLive(false);
      setLate(true);
      return;
    }
    setLate(false);
    setReady(true);
  };

  const onPick = (pick: Pick | null, how: PickHow) => {
    if (how === "hover") setHover(pick?.slug ?? null);
    else if (how === "tap") setTap(pick);
    else if (pick) router.push(`/units/${pick.slug}`);
  };

  const drop = () => {
    setTap(null);
    if (live) {
      setDropKey((k) => k + 1);
      return;
    }
    asked.current = true;
    setLive(true);
  };

  const showing = live && ready && !failed;
  const hovered = hover ? KIT.find((k) => k.slug === hover) : undefined;
  const tapped = tap ? KIT.find((k) => k.kinds.includes(tap.kind)) : undefined;
  const titleOf = (slug: string) => units.find((u) => u.slug === slug)?.title ?? "";

  return (
    <div className="hero-figure">
      <div
        ref={stageRef}
        className="hero-stage"
        data-cursor={live && !failed ? (hovered ? "tag" : "view") : undefined}
        data-cursor-label={hovered ? `${hovered.number} ${hovered.short}` : "Push"}
        data-live={showing ? "true" : "false"}
      >
        {/* A square still for the 1:1 phone stage, so the pile is not cropped at the sides. */}
        <picture>
          <source media="(max-width: 767px)" srcSet={`${BASE}/hero-still-sq.jpg`} width={700} height={700} />
          <img
            className="hero-still"
            src={`${BASE}/hero-still.jpg`}
            alt=""
            width={1463}
            height={732}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        {live && !failed && (
          <div className="hero-canvas">
            <SceneBoundary onError={onError}>
              <PhysicsScene
                stageRef={stageRef}
                mobile={mobile}
                dropKey={dropKey}
                hold={!ready}
                onReady={onReady}
                onError={onError}
                highlight={showing ? keyOn : null}
                onPick={onPick}
              />
            </SceneBoundary>
          </div>
        )}
        {showing && tap && tapped && (
          <Link href={`/units/${tapped.slug}`} className="hero-chip" data-cursor="link">
            <span>
              {PIECE[tap.kind]}: <span className="num">{tapped.number}</span> {titleOf(tapped.slug)}
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
        {!failed && ((live && ready) || late) && (
          <button type="button" className="btn-quiet hero-drop" data-cursor="link" onClick={drop}>
            Drop them again
          </button>
        )}
      </div>
      <div className="hero-key">
        <div className="hero-key-head">
          <span>What&rsquo;s in the tray, by unit</span>
          <span className="hero-key-hint" aria-hidden="true">
            <span className="hint-fine">Pause on a piece to name it</span>
            <span className="hint-touch">Tap a piece to name it</span>
          </span>
        </div>
        <ul>
          {KIT.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/units/${k.slug}`}
                data-on={hover === k.slug || tap?.slug === k.slug ? "true" : undefined}
                onPointerEnter={() => setKeyOn(k.slug)}
                onPointerLeave={() => setKeyOn((v) => (v === k.slug ? null : v))}
                onFocus={() => setKeyOn(k.slug)}
                onBlur={() => setKeyOn((v) => (v === k.slug ? null : v))}
              >
                <span className="num">{k.number}</span> {k.pieces}
                <span className="visually-hidden">: {titleOf(k.slug)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
