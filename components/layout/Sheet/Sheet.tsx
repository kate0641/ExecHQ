"use client";

import { FOCUSABLE, keepTabInside } from "@/components/focus";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** The dialog's accessible name. */
  label: string;
  /** Where focus goes on close, when the control that opened the sheet has
   *  been replaced while it was open. Defaults to the opener. */
  returnFocusTo?: () => HTMLElement | null;
  children: ReactNode;
  /** Render in place instead of over the device screen. For the catalogue,
   *  where there is no screen to cover. */
  inline?: boolean;
  /** How much of the screen it takes: up from the foot (the default), taller, a card in the
   *  middle (`modal`), or the whole screen with no grab bar (`full`). */
  size?: "default" | "tall" | "modal" | "full";
  /** A selector inside the sheet for what takes focus as it opens, such as
   *  "textarea, input" for a sheet that edits something. Defaults to the
   *  heading (with tabindex="-1"), else the first control. */
  initialFocus?: string;
  className?: string;
}

/**
 * A sheet that slides up over the phone screen, not the browser window.
 *
 * A native modal `<dialog>` would sit in the top layer and cover the whole
 * window, escaping the simulated device, so this one is drawn over the
 * device screen and does the modal work itself: it moves focus in, keeps Tab
 * inside, closes on Escape, makes the screen behind it inert, and gives focus
 * back to whatever opened it.
 */
export function Sheet({
  open,
  onClose,
  label,
  children,
  returnFocusTo,
  inline = false,
  size = "default",
  initialFocus,
  className,
}: SheetProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const [host, setHost] = useState<Element | null>(null);
  // The latest handlers, so the modal setup runs once per opening rather than
  // on every render.
  const handlers = useRef({ onClose, returnFocusTo, initialFocus });
  useEffect(() => {
    handlers.current = { onClose, returnFocusTo, initialFocus };
  });

  // Find the device screen this sheet belongs to, from where it is mounted.
  useEffect(() => {
    if (inline) return;
    setHost(anchor.current?.closest(".device__screen") ?? null);
  }, [inline]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const content = host?.querySelector<HTMLElement>(".device__content");
    if (content) content.inert = true;
    // Without scrolling: the device screen clips its content, so letting the
    // browser scroll it to reveal the field would drag the sheet out of place.
    // The sheet's heading takes focus when it can (one with tabindex="-1"), so
    // a screen reader starts at the top and no ring sits on the close button
    // as the sheet opens. Otherwise the first control.
    const wanted = handlers.current.initialFocus;
    const start =
      (wanted ? panel.current?.querySelector<HTMLElement>(wanted) : null) ??
      panel.current?.querySelector<HTMLElement>(':is(h1, h2, h3)[tabindex="-1"]') ??
      panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    start?.focus({ preventScroll: true });

    function onKey(event: KeyboardEvent) {
      // With a sheet open over another (a question over an open draft), only
      // the top one answers Escape and keeps Tab inside.
      const open = document.querySelectorAll(".sheet__panel");
      if (open.length > 1 && open[open.length - 1] !== panel.current) return;
      if (event.key === "Escape") {
        event.preventDefault();
        handlers.current.onClose();
        return;
      }
      keepTabInside(event, panel.current);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      // The screen stays inert while another sheet is still open over it.
      if (content && !host?.querySelector(".sheet__panel")) content.inert = false;
      // After React has swapped in whatever replaced the opener. A timeout,
      // not an animation frame: frames pause in a background tab.
      window.setTimeout(() => {
        // A sheet that opened by itself had no opener (focus was on the page), so it uses the fallback.
        const target = opener?.isConnected && opener !== document.body ? opener : handlers.current.returnFocusTo?.();
        target?.focus();
      }, 0);
    };
  }, [open, host]);

  const sheet = open ? (
    <div className={["sheet", inline ? "sheet--inline" : null, size === "default" ? null : `sheet--${size}`, className].filter(Boolean).join(" ")}>
      {/* The scrim closes on a pointer tap; Escape and the sheet's own close
          button are the keyboard routes, so it is hidden from the tab order. */}
      <div className="sheet__scrim" onClick={onClose} aria-hidden="true" />
      {/* Opened with the attribute, not showModal(): the top layer would put it
          over the whole window instead of the phone. The modal behaviour is
          done by hand above. */}
      <dialog className="sheet__panel" open aria-modal="true" aria-label={label} ref={panel}>
        <span className="sheet__grab" aria-hidden="true" />
        {children}
      </dialog>
    </div>
  ) : null;

  return (
    <>
      <span ref={anchor} hidden />
      {inline || !host ? sheet : sheet && createPortal(sheet, host)}
    </>
  );
}

export default Sheet;
