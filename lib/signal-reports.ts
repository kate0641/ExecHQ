import { useMemo, useSyncExternalStore } from "react";

/**
 * What she has reported on Presence's signals herself: a number today, her own target, and where
 * she started for a signal nothing else knew. Kept in this browser, apart for the person who came
 * through onboarding ("onboarded") and the sample, so each keeps its own. Doing onboarding again
 * clears the first; the dock's reset clears both.
 */
const STORAGE_KEY = "exechq-execengine-signal-reports";

export type SignalReport = { now?: number; goal?: number; start?: number };
export type SignalReports = Partial<Record<string, SignalReport>>;
export type ReportsFor = "onboarded" | "sample";
type Stored = Partial<Record<ReportsFor, SignalReports>>;

const listeners = new Set<() => void>();

function read(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): Stored {
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" ? (value as Stored) : {};
  } catch {
    return {};
  }
}

function write(stored: Stored) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage can be off; what she reported then holds for the visit only.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useSignalReports(who: ReportsFor): SignalReports {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(raw)[who] ?? {}, [raw, who]);
}

export function saveSignalReport(who: ReportsFor, id: string, report: SignalReport) {
  const stored = parse(read());
  write({ ...stored, [who]: { ...stored[who], [id]: report } });
}

/** Clears what one of them reported, or both. */
export function resetSignalReports(who?: ReportsFor) {
  if (!who) return write({});
  const stored = parse(read());
  write({ ...stored, [who]: {} });
}
