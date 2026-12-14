import { useSyncExternalStore } from "react";
import type { OwnItem } from "@/flows/execengine-mvp/desktop/AddOwn";
import { SEED_DRAFTS, SEED_SAVED } from "@/flows/execengine-mvp/phone/library/library-data";
import { DEADLINE_SEED, LOG_SEED, type Day } from "@/flows/execengine-mvp/phone/home/home-days";

/**
 * What ExecEngine MVP keeps between visits, on the phone and the desktop alike: the Lite experiment's Home
 * record, which the desktop's sections now read and write too. Upcoming (the pitches she saved
 * with a deadline, and whether she has sent each), what she saved to her Library, and her logs of
 * how things went, kept with each piece for the Library to show. In this browser only. Picking a
 * day from the bar puts them back as that day starts.
 */
const KEY = "exechq-execengine-mvp";

/** A pitch on Upcoming. Marked submitted, it leaves the list for Awaiting Feedback, with the
 *  day she sent it. */
export type DeadlineEntry = { id: string; submitted: boolean; submittedOn?: number; /** The desktop marks one she has started a draft for. */ drafted?: boolean };
/** A log of how something went: each question, and what she said. */
export type LogEntry = { title: string; kind: string; lines: { ask: string; said: string }[]; /** The day she last logged it. */ on?: number };

export interface HomeRecord {
  /** The day the reviewer picked. */
  day: Day;
  deadlines: DeadlineEntry[];
  saved: string[];
  logs: Record<string, LogEntry>;
  /** Her signal numbers as she last reported them, over the day's. */
  signals: Partial<Record<string, number>>;
  /** Wins she added to her signals, or set aside. */
  winsDone: string[];
  /** Wins that have popped up on Home and that she answered, so they don't pop up again. */
  winsSeen: string[];
  /** The role she's aiming for, once she has said; until then ExecEngine suggests one. */
  aspired?: string;
  /** Her role today, if she has changed it from her account's. */
  current?: string;
  /** Drafts she wrote in the Workshop and kept, newest first. */
  drafts: SavedDraft[];
  /** Files and links she added to her Library herself, oldest first. */
  own: OwnItem[];
  /** The Workshop's steps she filled in and left before writing, by where she started: an
   *  opportunity's id, or "new". */
  steps: Record<string, WorkshopSteps>;
}

/** What she had filled in on the Workshop's steps, kept if she leaves before writing. */
export type WorkshopSteps = {
  target: string;
  format: string;
  theme: string;
  source: string;
  say: string;
  tone: string;
  ownTone: string;
  audience: string;
  ownAudience: string;
  active: number;
  reached: number;
};

/** An earlier version of a draft, kept under it. */
export type DraftVersion = { title: string; paragraphs: string[]; on: number; what?: string };

/** A draft from the Workshop, kept for her Library. */
export type SavedDraft = {
  id: string;
  target: string;
  title: string;
  paragraphs: string[];
  /** The day she kept it. */
  on?: number;
  /** The opportunity she wrote it for, from its Pitch button. Once she marks that pitch submitted,
   *  the draft and what she logs about it are one entry in her Library. */
  opp?: string;
  /** What made this version, and the day it was made. */
  what?: string;
  at?: number;
  /** Earlier versions, oldest first. */
  versions?: DraftVersion[];
};

const startOf = (day: Day): HomeRecord => ({ day, deadlines: DEADLINE_SEED[day].map((d) => ({ ...d })), saved: [...SEED_SAVED[day]], logs: { ...LOG_SEED[day] }, signals: {}, winsDone: [], winsSeen: [], drafts: SEED_DRAFTS[day].map((d) => ({ ...d })), own: [], steps: {} });
const SERVER: HomeRecord = startOf(1);

const listeners = new Set<() => void>();
let cached: HomeRecord | null = null;

function read(): HomeRecord {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(KEY);
    cached = raw ? { ...SERVER, ...(JSON.parse(raw) as Partial<HomeRecord>) } : SERVER;
  } catch {
    cached = SERVER;
  }
  return cached;
}

function write(next: HomeRecord) {
  cached = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

/** The day as it starts: its deadlines, nothing logged. */
export const startDay = (day: Day) => write(startOf(day));

/** Saved to Upcoming, or taken off. */
export function toggleDeadline(id: string) {
  const was = read();
  if (!was.deadlines.some((d) => d.id === id)) notify("upcoming");
  write({
    ...was,
    deadlines: was.deadlines.some((d) => d.id === id) ? was.deadlines.filter((d) => d.id !== id) : [...was.deadlines, { id, submitted: false }],
  });
}

export function setSubmitted(id: string, submitted: boolean) {
  const was = read();
  write({
    ...was,
    deadlines: was.deadlines.map((d) => (d.id === id ? { ...d, submitted, submittedOn: submitted ? was.day : undefined } : d)),
  });
}

export function toggleSaved(id: string) {
  const was = read();
  if (!was.saved.includes(id)) notify("library");
  write({ ...was, saved: was.saved.includes(id) ? was.saved.filter((s) => s !== id) : [...was.saved, id] });
}

export function saveLog(id: string, log: LogEntry) {
  const was = read();
  write({ ...was, logs: { ...was.logs, [id]: log } });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useHome(): HomeRecord {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}

/** Whether what was kept has been read: false while the page is first drawn from the server's copy. */
export function useHomeReady(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function saveSignals(numbers: Partial<Record<string, number>>, win?: string) {
  const was = read();
  write({ ...was, signals: { ...was.signals, ...numbers }, winsDone: win ? [...was.winsDone, win] : was.winsDone });
}

export function setWinDone(id: string) {
  const was = read();
  write({ ...was, winsDone: [...was.winsDone, id] });
}

/** She answered a win's pop-up, either way: it stays a card in Your Next Moves. */
export function seeWin(id: string) {
  const was = read();
  if (!was.winsSeen.includes(id)) write({ ...was, winsSeen: [...was.winsSeen, id] });
}

export function saveAspired(role: string) {
  write({ ...read(), aspired: role.trim() || undefined });
}

export function saveCurrentRole(role: string) {
  write({ ...read(), current: role.trim() || undefined });
}

/** Every draft the Workshop writes is saved to her Library as it is written; a revise replaces it
 *  in place, keeping the day it was first saved, and the version it replaces goes under it. */
export function saveDraft(draft: SavedDraft) {
  const was = read();
  const kept = was.drafts.find((d) => d.id === draft.id);
  const changed = kept && kept.paragraphs.join("\n") !== draft.paragraphs.join("\n");
  const versions = changed
    ? [...(kept.versions ?? []), { title: kept.title, paragraphs: kept.paragraphs, on: kept.at ?? kept.on ?? was.day, what: kept.what }]
    : kept?.versions;
  write({
    ...was,
    drafts: [
      { ...draft, on: kept?.on ?? draft.on ?? was.day, at: changed || !kept ? was.day : kept.at, versions },
      ...was.drafts.filter((d) => d.id !== draft.id),
    ],
  });
}

/** An earlier version brought back: it becomes the draft, and the one it replaces is kept too. */
export function restoreVersion(id: string, index: number, what: string) {
  const kept = read().drafts.find((d) => d.id === id);
  const back = kept?.versions?.[index];
  if (!kept || !back) return;
  saveDraft({ ...kept, title: back.title, paragraphs: back.paragraphs, what });
}

/** The Workshop's steps, kept as she fills them in; taken away once the draft is written. */
export function saveSteps(key: string, steps: WorkshopSteps | null) {
  const was = read();
  const rest = Object.fromEntries(Object.entries(was.steps).filter(([k]) => k !== key));
  write({ ...was, steps: steps ? { ...rest, [key]: steps } : rest });
}

/** A pitch with no deadline marked submitted from its draft: it goes to Awaiting Feedback. */
export function markSubmitted(id: string) {
  const was = read();
  const on = was.deadlines.find((d) => d.id === id);
  write({
    ...was,
    deadlines: on
      ? was.deadlines.map((d) => (d.id === id ? { ...d, submitted: true, submittedOn: was.day } : d))
      : [...was.deadlines, { id, submitted: true, submittedOn: was.day }],
  });
  notify("submitted");
}

/** Drafting a pitch for one with a deadline puts it in Upcoming, marked as started. */
export function markDrafted(id: string) {
  const was = read();
  const on = was.deadlines.find((d) => d.id === id);
  if (on?.drafted) return;
  if (!on) notify("upcoming");
  write({ ...was, deadlines: on ? was.deadlines.map((d) => (d.id === id ? { ...d, drafted: true } : d)) : [...was.deadlines, { id, submitted: false, drafted: true }] });
}

/** Kept in her Library, or taken out. The same draft, revised, replaces the one kept. */
export function toggleDraft(draft: SavedDraft) {
  const was = read();
  const kept = was.drafts.find((d) => d.id === draft.id);
  const same = kept && kept.paragraphs.join() === draft.paragraphs.join();
  write({ ...was, drafts: same ? was.drafts.filter((d) => d.id !== draft.id) : [{ ...draft, on: draft.on ?? was.day }, ...was.drafts.filter((d) => d.id !== draft.id)] });
}

export function addOwn(item: OwnItem) {
  const was = read();
  notify("library");
  write({ ...was, own: [...was.own, item] });
}

/** Her own item, renamed. */
export function renameOwn(id: string, title: string) {
  const was = read();
  write({ ...was, own: was.own.map((o) => (o.id === id ? { ...o, title } : o)) });
}

export function removeOwn(id: string) {
  const was = read();
  write({ ...was, own: was.own.filter((o) => o.id !== id) });
}

/** The desktop's deadlines, as Insights keeps them: each with done (submitted) and drafted. */
export type DesktopDeadline = { id: string; done: boolean; drafted?: boolean };

export const desktopDeadlines = (record: HomeRecord): DesktopDeadline[] =>
  record.deadlines.map((d) => ({ id: d.id, done: d.submitted, drafted: d.drafted }));

/** The desktop's whole list back into the record. Done is submitted, on the day it was marked. */
export function replaceDeadlines(list: readonly DesktopDeadline[]) {
  const was = read();
  write({
    ...was,
    deadlines: list.map((d) => {
      const before = was.deadlines.find((x) => x.id === d.id);
      const submittedOn = d.done ? (before?.submitted ? before.submittedOn : was.day) : undefined;
      return { id: d.id, submitted: d.done, submittedOn, drafted: d.drafted };
    }),
  });
}

/**
 * What was just kept, for the green bar at the top of the screen: added to her library, to
 * Upcoming, saved to her drafts, or a win added to her Signal Picture. Only for this moment, never kept between visits. Each call is a
 * new notice, so the same one twice shows twice.
 */
export type NoticeKind = "library" | "upcoming" | "drafts" | "win" | "submitted";
export type Notice = { kind: NoticeKind; key: number };

let notice: Notice | null = null;
const noticeListeners = new Set<() => void>();

export function notify(kind: NoticeKind) {
  notice = { kind, key: (notice?.key ?? 0) + 1 };
  for (const listener of noticeListeners) listener();
}

export function clearNotice() {
  notice = null;
  for (const listener of noticeListeners) listener();
}

export function useNotice(): Notice | null {
  return useSyncExternalStore(
    (listener) => {
      noticeListeners.add(listener);
      return () => noticeListeners.delete(listener);
    },
    () => notice,
    () => null
  );
}
