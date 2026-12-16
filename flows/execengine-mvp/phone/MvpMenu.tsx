"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { keepTabInside } from "@/components/focus";
import { MenuBar, initials } from "@/components/navigation/MenuBar";
import { MenuDrawer } from "@/components/navigation/MenuDrawer";
import { useLoop } from "@/lib/loop-store";
import { LISTED, MVP_HREF, sectionHref } from "@/flows/execengine-mvp/sections";

/**
 * ExecEngine MVP's navigation on the tablet and phone, ExecEngine Lite's menu. A slim bar at the top of every signed-in
 * page, the menu button on the left, the logo in the middle (on Home too) and her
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


/** How the bar tucks: the run one way it takes to switch, the time the bars take to settle, the
 *  top of the page where it always shows, and the shortest page worth tucking for, in pixels. */
const RUN = 24;
const SETTLE_MS = 400;
const TOP_ZONE = 64;
const SHORT_PAGE = 240;

const BUTTON_ID = "mvp-menu-button";
const PANEL_ID = "mvp-menu-panel";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The ExecEngine MVP's menu on the tablet and phone, listing Home and the
 *  sections. The section showing is read from the address. */
export function MvpMenu() {
  return (
    <Suspense fallback={null}>
      <MvpMenuInner />
    </Suspense>
  );
}

function MvpMenuInner() {
  const tab = useSearchParams().get("tab") ?? "home";
  const account = useLoop().account;
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  // Drawn a frame after it opens, so it slides in; slid away before it is taken off.
  const [shown, setShown] = useState(false);
  // Scrolling down tucks the bar away; scrolling up brings it back.
  const [tucked, setTucked] = useState(false);
  // A new page starts with the bar showing.
  const page = tab;
  const [seenPage, setSeenPage] = useState(page);
  if (seenPage !== page) {
    setSeenPage(page);
    setTucked(false);
  }
  useEffect(() => {
    tuckedRef.current = tucked;
  }, [tucked]);
  const home = MVP_HREF;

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
              <MenuBar
                menu={{ id: BUTTON_ID, controls: PANEL_ID, expanded: open, label: COPY.open, onClick: () => (open ? close() : setOpen(true)) }}
                home={{ href: home, label: COPY.home }}
                me={{ href: sectionHref("profile"), label: COPY.profile, initials: initials(account.name, account.lastName), current: tab === "profile" }}
                tucked={tucked && !open}
                onFocus={() => setTucked(false)}
              />
              {open ? (
                <MenuDrawer
                  id={PANEL_ID}
                  label={COPY.label}
                  closeLabel={COPY.close}
                  items={LISTED.map((section) => ({ id: section.id, href: sectionHref(section.id), label: section.label, detail: section.detail, icon: section.icon }))}
                  currentId={tab}
                  shown={shown}
                  onClose={close}
                  onPick={() => {
                    setShown(false);
                    setOpen(false);
                  }}
                />
              ) : null}
            </>,
            screen
          )
        : null}
    </>
  );
}
