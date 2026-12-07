import { useSyncExternalStore } from "react";

/**
 * Her resume and LinkedIn screenshots: what she uploaded in onboarding, kept apart
 * from Home's record so picking a day doesn't take them away. Shown in her Library under Yours
 * and on her Positioning Statement, where she can add to them or take one out. Before she has
 * been through onboarding in this browser, the sample files stand in.
 */
const KEY = "exechq-execengine-mvp-profile-files";

/** The prototype reads nothing: adding a file "attaches" the next of these, as onboarding does. */
export const SAMPLE_FILES = ["Resume.pdf", "LinkedIn profile 1.png", "LinkedIn profile 2.png", "LinkedIn profile 3.png"];
const STARTING = SAMPLE_FILES.slice(0, 3);

const listeners = new Set<() => void>();
let cached: string[] | null = null;

function read(): string[] {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(KEY);
    cached = raw ? (JSON.parse(raw) as string[]) : STARTING;
  } catch {
    cached = STARTING;
  }
  return cached;
}

function write(next: string[]) {
  cached = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

/** Her files now, outside React. */
export const profileFiles = (): string[] => read();

export const saveProfileFiles = (files: string[]) => write([...files]);

/** The next file, as the stand-in picker gives it. */
export function addProfileFile() {
  const all = read();
  const next = SAMPLE_FILES.find((name) => !all.includes(name)) ?? `LinkedIn profile ${all.length}.png`;
  write([...all, next]);
  return next;
}

export const removeProfileFile = (name: string) => write(read().filter((f) => f !== name));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useProfileFiles(): string[] {
  return useSyncExternalStore(subscribe, read, () => STARTING);
}

/** A file's id in the Library. */
export const profileFileId = (name: string) => `profile-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
