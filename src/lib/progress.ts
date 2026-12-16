import { useSyncExternalStore } from "react";

/**
 * Where a student has got to, kept in this browser's localStorage and nowhere
 * else: which units they have opened, which worked examples they have read to
 * the answer, and the last page they were on. Nothing is sent anywhere.
 */
const KEY = "arcwise-progress";

export type UnitProgress = { visited: number; read: string[] };
export type Progress = { last: string | null; units: Record<string, UnitProgress> };

const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheValue: Progress | null = null;

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Parse defensively: the value is whatever is in storage, possibly old or edited. */
function parse(raw: string | null): Progress | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || !data.units || typeof data.units !== "object") return null;
    const units: Record<string, UnitProgress> = {};
    for (const [slug, u] of Object.entries(data.units as Record<string, Partial<UnitProgress>>)) {
      if (!u || typeof u !== "object") continue;
      units[slug] = {
        visited: typeof u.visited === "number" ? u.visited : 0,
        read: Array.isArray(u.read) ? u.read.filter((x): x is string => typeof x === "string") : [],
      };
    }
    return { last: typeof data.last === "string" ? data.last : null, units };
  } catch {
    return null;
  }
}

/** The same object for the same stored value, as useSyncExternalStore needs. */
function getProgress(): Progress | null {
  const raw = readRaw();
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheValue = parse(raw);
  }
  return cacheValue;
}

function writeRaw(raw: string | null) {
  try {
    if (raw === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, raw);
  } catch {
    /* private mode or storage full: progress just isn't kept */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) cb();
  };
  listeners.add(cb);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Progress on this device, or null on the server, on first paint and when there is none. */
export function useProgress() {
  return useSyncExternalStore(subscribe, getProgress, () => null);
}

export function markVisited(slug: string) {
  const p = getProgress() ?? { last: null, units: {} };
  const u = p.units[slug] ?? { visited: 0, read: [] };
  writeRaw(JSON.stringify({ last: slug, units: { ...p.units, [slug]: { ...u, visited: Date.now() } } }));
}

export function markRead(slug: string, exampleId: string) {
  const p = getProgress() ?? { last: slug, units: {} };
  const u = p.units[slug] ?? { visited: Date.now(), read: [] };
  if (u.read.includes(exampleId)) return;
  writeRaw(JSON.stringify({ ...p, units: { ...p.units, [slug]: { ...u, read: [...u.read, exampleId] } } }));
}

/** Clears everything and returns what was stored, so it can be put back. */
export function clearProgress(): string | null {
  const raw = readRaw();
  writeRaw(null);
  return raw;
}

export function restoreProgress(raw: string) {
  writeRaw(raw);
}
