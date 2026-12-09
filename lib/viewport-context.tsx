"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { getHubPageByPath } from "@/lib/hub-pages";
import { getFlow } from "@/lib/manifest";

export type Viewport = "web" | "tablet" | "mobile";

export const VIEWPORTS: readonly Viewport[] = ["web", "tablet", "mobile"];

export const VIEWPORT_LABELS: Record<Viewport, string> = {
  web: "Web",
  tablet: "Tablet",
  mobile: "Mobile",
};

const STORAGE_KEY = "exechq.viewport";

/**
 * ExecEngine is a mobile-first product, so a product page opens on the phone unless
 * the reviewer has chosen otherwise. The prototype's own pages — the hub, the
 * catalogue and the stylesheet — and the Admin Dashboard are web only, and
 * override this.
 */
const DEFAULT_VIEWPORT: Viewport = "mobile";

function isViewport(value: unknown): value is Viewport {
  return typeof value === "string" && (VIEWPORTS as readonly string[]).includes(value);
}

/* -----------------------------------------------------------------------------
   The selection is held in a tiny external store rather than component state, so
   it can be read synchronously on the client through useSyncExternalStore. React
   renders the server snapshot first and swaps in the stored value after
   hydration, which is what keeps the persisted choice from causing a mismatch.
   -------------------------------------------------------------------------- */

const listeners = new Set<() => void>();
let cached: Viewport | null = null;

/**
 * A shared link can name its viewport (`?viewport=web`), so a page meant for the desktop opens on
 * it for someone who has never chosen. It becomes their choice, as if they had picked it in the
 * dock, the way the hub's web links do.
 */
function readLinkedViewport(): Viewport | null {
  const linked = new URLSearchParams(window.location.search).get("viewport");
  if (!isViewport(linked)) return null;
  try {
    window.localStorage.setItem(STORAGE_KEY, linked);
  } catch {
    // Not being able to persist is not worth failing over.
  }
  return linked;
}

function readStoredViewport(): Viewport {
  const linked = readLinkedViewport();
  if (linked) return linked;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isViewport(stored)) return stored;
  } catch {
    // Private browsing or storage disabled: the default is fine.
  }
  return DEFAULT_VIEWPORT;
}

function getSnapshot(): Viewport {
  if (cached === null) cached = readStoredViewport();
  return cached;
}

function getServerSnapshot(): Viewport {
  return DEFAULT_VIEWPORT;
}

function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  cached = isViewport(event.newValue) ? event.newValue : DEFAULT_VIEWPORT;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", handleStorage);
  };
}

function writeViewport(next: Viewport) {
  cached = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Not being able to persist is not worth failing over.
  }
  for (const listener of listeners) listener();
}

interface ViewportContextValue {
  /** What the user last chose. Kept even while a web-only flow overrides it. */
  selected: Viewport;
  /** What is actually rendered. Always "web" on a web-only flow. */
  viewport: Viewport;
  setViewport: (next: Viewport) => void;
  /** True on flows the manifest marks `webOnly`. */
  locked: boolean;
  /** Set when Web is picked but the window is too narrow for the desktop layout, so the tablet
   *  layout shows: why, for the toggle's Web option. */
  narrowReason: string | null;
  /** Why the toggle is locked, for the accessible explanation. */
  lockReason: string | null;
}

const ViewportContext = createContext<ViewportContextValue | null>(null);

/* -----------------------------------------------------------------------------
   Narrow windows. ExecEngine MVP's desktop layout needs 1024px; below that, a
   browser gets the tablet layout (the phone's, wider). Web picked in a window
   that narrow shows the tablet, in its frame, as a lock does: the pick is kept.
   -------------------------------------------------------------------------- */
export const NARROW_WEB = 1024;
/** The flows that follow this rule. */
const NARROW_FLOWS = new Set(["execengine-mvp"]);
const isNarrow = () => window.innerWidth < NARROW_WEB;
function subscribeWidth(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}

/**
 * Holds the viewport selection for the whole prototype.
 *
 * Lives in the root layout so the choice survives navigation, and mirrors to
 * localStorage so it survives a reload.
 *
 * Web-only flows (`webOnly` in the manifest) are locked to web here rather than
 * in the toggle, so every consumer sees the same effective viewport.
 */
export function ViewportProvider({ children }: { children: ReactNode }) {
  const selected = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const pathname = usePathname();

  // A route is web only either because its flow says so, or because it is one
  // of the prototype's own pages.
  const flowSlug = pathname.split("/").filter(Boolean)[0];
  const flow = flowSlug ? getFlow(flowSlug) : undefined;
  const hubPage = getHubPageByPath(pathname);
  const webOnlyPage = flow?.webOnly ? flow : hubPage?.webOnly ? hubPage : undefined;
  const locked = Boolean(webOnlyPage);
  const narrow = useSyncExternalStore(subscribeWidth, isNarrow, () => false);
  const narrowed = !locked && selected === "web" && narrow && Boolean(flowSlug && NARROW_FLOWS.has(flowSlug));

  const value = useMemo<ViewportContextValue>(
    () => ({
      selected,
      viewport: locked ? "web" : narrowed ? "tablet" : selected,
      setViewport: writeViewport,
      locked,
      lockReason: webOnlyPage ? `The ${webOnlyPage.title} is web only.` : null,
      narrowReason: narrowed ? `Under ${NARROW_WEB}px wide, so it shows the tablet layout` : null,
    }),
    [selected, locked, webOnlyPage, narrowed]
  );

  return <ViewportContext.Provider value={value}>{children}</ViewportContext.Provider>;
}

export function useViewport(): ViewportContextValue {
  const context = useContext(ViewportContext);
  if (!context) {
    throw new Error("useViewport must be used inside a ViewportProvider");
  }
  return context;
}
