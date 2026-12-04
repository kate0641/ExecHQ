import { useMemo, useSyncExternalStore } from "react";

/**
 * What she has reported on Presence's signals herself: a number today, and where she started for a
 * signal nothing else knew. Kept in this browser, apart for the person who came
 * through onboarding ("onboarded") and the sample, so each keeps its own. Doing onboarding again
 * clears the first; the dock's reset clears both.
 */
const STORAGE_KEY = "exechq-execengine-signal-reports";

export type SignalReport = { now?: number; start?: number };
export type SignalReports = Partial<Record<string, SignalReport>>;
export type ReportsFor = "onboarded" | "sample";
/** Also, by id, the wins logged elsewhere she has been reminded of and added or set aside. */
type Stored = Partial<Record<ReportsFor, SignalReports>> & { noted?: Partial<Record<ReportsFor, string[]>> };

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

const NONE: string[] = [];

/** The wins she has added to her signals or set aside, so each reminder shows once. */
export function useNotedWins(who: ReportsFor): readonly string[] {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(raw).noted?.[who] ?? NONE, [raw, who]);
}

export function noteWins(who: ReportsFor, ids: string[]) {
  const stored = parse(read());
  const noted = stored.noted?.[who] ?? [];
  write({ ...stored, noted: { ...stored.noted, [who]: [...new Set([...noted, ...ids])] } });
}

/** Brings wins back to be asked about, as if neither added nor set aside: the dock does this for
 *  the sample win when a reviewer picks the box's win state. */
export function unnoteWins(ids: string[]) {
  const stored = parse(read());
  const noted = Object.fromEntries(Object.entries(stored.noted ?? {}).map(([who, list]) => [who, (list ?? []).filter((id) => !ids.includes(id))]));
  write({ ...stored, noted });
}

export function saveSignalReport(who: ReportsFor, id: string, report: SignalReport) {
  const stored = parse(read());
  write({ ...stored, [who]: { ...stored[who], [id]: report } });
}

/** Clears what one of them reported, or both. */
export function resetSignalReports(who?: ReportsFor) {
  if (!who) return write({});
  const stored = parse(read());
  write({ ...stored, [who]: {}, noted: { ...stored.noted, [who]: [] } });
}
