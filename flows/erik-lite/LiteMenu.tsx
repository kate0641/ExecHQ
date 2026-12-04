"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keepTabInside } from "@/components/focus";
import { Icon } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";
import { useLoop } from "@/lib/loop-store";
import type { NavDestination } from "@/lib/manifest";
import { SECTIONS, sectionHref } from "./sections";

/**
 * ExecEngine Lite's navigation: a menu (Kate, 2 Dec). A slim bar at the top of every signed-in
 * page, the menu button on the left, the logo in the middle (on Home too, Erik 3 Dec) and her
 * initials on the right, for Profile; the button opens a drawer from the
 * left with Lite's pages. The Playbook is not one of them: its tools and library live on Home.
 * The advisor's pill stays at the foot of the page for asking.
 */
const COPY = {
  open: "Open the menu",
  close: "Close the menu",
  label: "Menu",
  home: "ExecEngine home",
  profile: "Profile and settings",
};

/** Her initials, from her name: first and last, or the first two letters of one. */
const initials = (first?: string, last?: string) =>
  ((first?.trim()[0] ?? "") + (last?.trim()[0] ?? "")).toUpperCase() || "?";


/** How the bar tucks: the run one way it takes to switch, the time the bars take to settle, the
 *  top of the page where it always shows, and the shortest page worth tucking for, in pixels. */
const RUN = 24;
const SETTLE_MS = 400;
const TOP_ZONE = 64;
const SHORT_PAGE = 240;

const BUTTON_ID = "lite-menu-button";
const PANEL_ID = "lite-menu-panel";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Erik Lite (Erik, 3 Dec): the menu lists Home and the Main Hub's five sections, Eric 12/2's, in
 *  place of the manifest's pages. The section showing is read from the address. */
export function LiteMenu(props: { destinations: NavDestination[]; currentFlow: string }) {
  return (
    <Suspense fallback={null}>
      <LiteMenuInner {...props} />
    </Suspense>
  );
}

function LiteMenuInner({ destinations, currentFlow }: { destinations: NavDestination[]; currentFlow: string }) {
  const tab = useSearchParams().get("tab") ?? "home";
  const account = useLoop().account;
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  // Drawn a frame after it opens, so it slides in; slid away before it is taken off.
  const [shown, setShown] = useState(false);
  // Scrolling down tucks the bar away; scrolling up brings it back (Erik, 3 Dec).
  const [tucked, setTucked] = useState(false);
  // A new page starts with the bar showing.
  const page = `${currentFlow}/${tab}`;
  const [seenPage, setSeenPage] = useState(page);
  if (seenPage !== page) {
    setSeenPage(page);
    setTucked(false);
  }
  useEffect(() => {
    tuckedRef.current = tucked;
  }, [tucked]);
  const home = destinations.find((d) => d.flowSlug === "homepage")?.href ?? destinations[0]?.href ?? "/";

  useEffect(() => {
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? null);
  }, []);

  // Steady, so it doesn't flicker: it takes a short run one way to switch, it ignores the page
  // moving while the bars resize (that's the bars, not her, including being pulled back at the
  // foot as the page grows), and a page too short to need the room never tucks.
  const tuckedRef = useRef(false);
  useEffect(() => {
    const content = screen?.querySelector<HTMLElement>(".device__content");
    if (!content) return;
    let last = content.scrollTop;
    let height = content.clientHeight;
    let travel = 0;
    let lockUntil = 0;
    const set = (next: boolean) => {
      if (tuckedRef.current === next) return;
      tuckedRef.current = next;
      setTucked(next);
      travel = 0;
      lockUntil = performance.now() + SETTLE_MS;
    };
    const onScroll = () => {
      const y = content.scrollTop;
      const delta = y - last;
      last = y;
      // The page grew or shrank under her: the bars resizing moved it, not her.
      const resized = content.clientHeight !== height;
      height = content.clientHeight;
      if (resized || performance.now() < lockUntil) return;
      const max = content.scrollHeight - content.clientHeight;
      if (y <= TOP_ZONE || max < SHORT_PAGE) return set(false);
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      if (travel > RUN) set(true);
      else if (travel < -RUN) set(false);
    };
    content.addEventListener("scroll", onScroll, { passive: true });
    return () => content.removeEventListener("scroll", onScroll);
  }, [screen]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => setShown(true));
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  function close() {
    setShown(false);
    window.setTimeout(() => {
      setOpen(false);
      document.getElementById(BUTTON_ID)?.focus();
    }, reduced() ? 0 : 280);
  }
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  // Open, the drawer is modal: the page behind is inert, Escape closes it, Tab stays inside.
  useEffect(() => {
    if (!screen || !shown) return;
    const content = screen.querySelector<HTMLElement>(".device__content");
    if (content) content.inert = true;
    document.querySelector<HTMLElement>(`#${PANEL_ID} [aria-current="page"], #${PANEL_ID} a`)?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      keepTabInside(event, document.getElementById(PANEL_ID));
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (content) content.inert = false;
    };
  }, [screen, shown]);

  return (
    <>
      <span ref={anchor} hidden />
      {screen
        ? createPortal(
            <>
              <div className={`lite-bar lite-bar--erik${tucked && !open ? " is-tucked" : ""}`} onFocus={() => setTucked(false)}>
                <button
                  type="button"
                  id={BUTTON_ID}
                  className="lite-bar__menu"
                  aria-expanded={open}
                  aria-controls={PANEL_ID}
                  onClick={() => (open ? close() : setOpen(true))}
                >
                  <Icon name="menu" size={24} />
                  <span className="u-visually-hidden">{COPY.open}</span>
                </button>
                <Link href={home} className="lite-bar__logo" aria-label={COPY.home}>
                  <Logo />
                </Link>
                {/* Profile lives here, as her initials, not in the menu (Erik, 3 Dec). */}
                <Link
                  href={sectionHref("profile")}
                  className="lite-bar__me"
                  aria-label={COPY.profile}
                  aria-current={currentFlow === "homepage" && tab === "profile" ? "page" : undefined}
                >
                  <span aria-hidden="true">{initials(account.name, account.lastName)}</span>
                </Link>
              </div>
              {open ? (
                <div className={`lite-menu${shown ? " is-shown" : ""}`}>
                  <button type="button" className="lite-menu__scrim" tabIndex={-1} aria-hidden="true" onClick={close} />
                  <nav className="lite-menu__panel" id={PANEL_ID} aria-label={COPY.label}>
                    <div className="lite-menu__head">
                      <Logo />
                      <button type="button" className="lite-menu__close" onClick={close}>
                        <Icon name="close" size={20} />
                        <span className="u-visually-hidden">{COPY.close}</span>
                      </button>
                    </div>
                    <ul className="lite-menu__list">
                      {SECTIONS.filter((section) => section.id !== "profile").map((section) => (
                        <li key={section.id}>
                          <Link
                            href={sectionHref(section.id)}
                            className="lite-menu__link"
                            aria-current={currentFlow === "homepage" && section.id === tab ? "page" : undefined}
                            onClick={() => {
                              setShown(false);
                              setOpen(false);
                            }}
                          >
                            <Icon name={section.icon} size={20} />
                            {section.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              ) : null}
            </>,
            screen
          )
        : null}
    </>
  );
}
