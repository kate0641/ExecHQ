"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keepTabInside } from "@/components/focus";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";
import { fullDate } from "@/lib/loop";
import { useLiteLoop } from "@/flows/erik-lite/records";
import type { NavDestination } from "@/lib/manifest";

/**
 * ExecEngine Lite's navigation: a menu (Kate, 2 Dec). A slim bar at the top of every signed-in
 * page, the menu button on the left and the logo in the middle (on Home, the day's date); the button opens a drawer from the
 * left with Lite's pages. The Playbook is not one of them: its tools and library live on Home.
 * The advisor's pill stays at the foot of the page for asking.
 */
const COPY = {
  open: "Open the menu",
  close: "Close the menu",
  label: "Menu",
  home: "ExecEngine home",
};

const ICONS: Record<string, IconName> = {
  homepage: "home",
  plan: "flag",
  signals: "trend-up",
  playbook: "pencil",
  "daily-briefing": "calendar",
  profile: "person",
};

const BUTTON_ID = "lite-menu-button";
const PANEL_ID = "lite-menu-panel";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function LiteMenu({ destinations, currentFlow }: { destinations: NavDestination[]; currentFlow: string }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  // Drawn a frame after it opens, so it slides in; slid away before it is taken off.
  const [shown, setShown] = useState(false);
  const loop = useLiteLoop();
  // On Home the bar carries the day's date in place of the logo (Kate, 2 Dec).
  const onHome = currentFlow === "homepage";
  const home = destinations.find((d) => d.flowSlug === "homepage")?.href ?? destinations[0]?.href ?? "/";

  useEffect(() => {
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? null);
  }, []);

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
              <div className="lite-bar">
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
                {onHome ? (
                  <p className="lite-bar__date">{fullDate(loop.today)}</p>
                ) : (
                  <Link href={home} className="lite-bar__logo" aria-label={COPY.home}>
                    <Logo />
                  </Link>
                )}
                <span className="lite-bar__end" aria-hidden="true" />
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
                      {destinations.map((d) => (
                        <li key={d.flowSlug}>
                          <Link
                            href={d.href}
                            className="lite-menu__link"
                            aria-current={d.flowSlug === currentFlow ? "page" : undefined}
                            onClick={() => {
                              setShown(false);
                              setOpen(false);
                            }}
                          >
                            <Icon name={ICONS[d.flowSlug] ?? "home"} size={20} />
                            {d.label}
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
