"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { clearProgress, markRead, markVisited, restoreProgress, useProgress } from "@/lib/progress";

/** How long an example's answer must stay on screen before it counts as read. */
const READ_DWELL_MS = 1000;
/** How long "Undo" stays offered after clearing. */
const UNDO_MS = 8000;

/**
 * Records this page as the last one opened and, on a unit page, marks each
 * worked example read once its answer has sat on screen for a second. Under
 * Try first the answer is hidden until revealed, so it counts only then.
 */
export function ProgressTracker({ slug }: { slug: string }) {
  useEffect(() => {
    markVisited(slug);
    const timers = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const article = e.target.closest("article.example");
          const id = article?.id.replace(/^ex-/, "");
          if (!id) continue;
          if (e.isIntersecting) {
            if (timers.has(e.target)) continue;
            timers.set(
              e.target,
              window.setTimeout(() => {
                markRead(slug, id);
                io.unobserve(e.target);
                timers.delete(e.target);
              }, READ_DWELL_MS),
            );
          } else {
            window.clearTimeout(timers.get(e.target));
            timers.delete(e.target);
          }
        }
      },
      { threshold: 0.5 },
    );
    document.querySelectorAll("article.example .example-steps > li:last-child").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [slug]);
  return null;
}

/** A check beside a worked example's number once it has been read. */
export function ExampleReadMark({ slug, id }: { slug: string; id: string }) {
  const progress = useProgress();
  if (!progress?.units[slug]?.read.includes(id)) return null;
  return (
    <span className="read-mark" title="Read">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="visually-hidden">Read</span>
    </span>
  );
}

/**
 * The last line of a unit card: the counts until the unit is opened, then one
 * tick per worked example, filled as each is read, like marks on a ruler.
 */
export function CardProgress({ slug, ids, fallback }: { slug: string; ids: string[]; fallback: ReactNode }) {
  const u = useProgress()?.units[slug];
  if (!u) return <>{fallback}</>;
  const read = ids.filter((id) => u.read.includes(id)).length;
  return (
    <>
      <span className="progress-ticks" aria-hidden="true">
        {ids.map((id) => (
          <i key={id} data-on={u.read.includes(id) ? "" : undefined} />
        ))}
      </span>
      {read === ids.length ? `All ${ids.length} examples read` : `${read} of ${ids.length} examples read`}
    </>
  );
}

type UnitRef = { slug: string; number: string; ids: string[] };

/**
 * Under the unit grid's heading: a note that progress is kept on this device,
 * which becomes a link back to where the student stopped. The line is always
 * there, so nothing below it moves when progress loads.
 */
export function ResumeLine({ units }: { units: UnitRef[] }) {
  const progress = useProgress();
  const [undo, setUndo] = useState<string | null>(null);
  const undoTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(undoTimer.current), []);

  let content: ReactNode;
  if (undo) {
    content = (
      <>
        <span>Progress cleared.</span>
        <button
          type="button"
          className="t-ui resume-button link-u"
          onClick={() => {
            restoreProgress(undo);
            setUndo(null);
          }}
        >
          Undo
        </button>
      </>
    );
  } else if (progress?.last) {
    const target = resumeTarget(progress.last, progress.units[progress.last]?.read ?? [], units);
    content = (
      <>
        <Link href={target.href} className="t-ui resume-link link-u">
          {target.label}
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M1.5 7H12m-4.5-4.5L12 7l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <button
          type="button"
          className="t-ui resume-button link-u muted"
          onClick={() => {
            const raw = clearProgress();
            if (!raw) return;
            setUndo(raw);
            window.clearTimeout(undoTimer.current);
            undoTimer.current = window.setTimeout(() => setUndo(null), UNDO_MS);
          }}
        >
          Clear progress
        </button>
      </>
    );
  } else {
    content = <span>Your place is saved as you read, on this device only.</span>;
  }

  return (
    <p className="resume-line t-small" aria-live="polite">
      {content}
    </p>
  );
}

function resumeTarget(last: string, read: string[], units: UnitRef[]) {
  if (last === "review") return { href: "/review", label: "Continue the final review" };
  const unit = units.find((u) => u.slug === last);
  if (!unit) return { href: "/#units", label: "Continue where you left off" };
  const next = unit.ids.findIndex((id) => !read.includes(id));
  if (next === -1) return { href: `/units/${unit.slug}#practice`, label: `Continue unit ${unit.number}, practice` };
  return { href: `/units/${unit.slug}#ex-${unit.ids[next]}`, label: `Continue unit ${unit.number}, example ${next + 1}` };
}
