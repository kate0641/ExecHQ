"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import { Icon, type IconName } from "@/components/primitives/Icon";

/* -----------------------------------------------------------------------------
   THE ITEMS
   -------------------------------------------------------------------------- */

/** Does something, then closes the menu. */
export interface MenuEntry {
  type: "item";
  id: string;
  label: string;
  icon?: IconName;
  onSelect: () => void;
}

/* -----------------------------------------------------------------------------
   POSITIONING
   The panel opens below its trigger, lined up with its start edge. If that
   would run past the screen it opens in, it flips: above instead of below,
   end-aligned instead of start. The screen is the simulated device when there
   is one, else the window. As a last resort it scrolls inside itself.
   -------------------------------------------------------------------------- */

interface Placement {
  vertical: "below" | "above";
  horizontal: "start" | "end";
  /** The most the panel may be tall before it scrolls. */
  maxHeight?: number;
}

const DEFAULT_PLACEMENT: Placement = { vertical: "below", horizontal: "start" };

function boundaryOf(el: HTMLElement): { top: number; right: number; bottom: number; left: number } {
  const screen = el.closest(".device__screen");
  if (screen) return screen.getBoundingClientRect();
  return { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };
}

function usePlacement(panel: RefObject<HTMLElement | null>, anchor: RefObject<HTMLElement | null>): Placement {
  const [placement, setPlacement] = useState<Placement>(DEFAULT_PLACEMENT);
  useLayoutEffect(() => {
    const el = panel.current;
    const at = anchor.current;
    if (!el || !at) return;
    const edge = parseFloat(getComputedStyle(el).getPropertyValue("--menu-edge")) * 16 || 8;
    const box = boundaryOf(el);
    const rect = el.getBoundingClientRect();
    const anchorRect = at.getBoundingClientRect();
    const next: Placement = { ...DEFAULT_PLACEMENT };
    // Below the trigger; above if there is more room there.
    const below = box.bottom - edge - anchorRect.bottom;
    const above = anchorRect.top - (box.top + edge);
    if (rect.height > below && above > below) next.vertical = "above";
    next.maxHeight = Math.max(160, next.vertical === "above" ? above : below);
    // Start-aligned; end-aligned if the start would run off the right edge.
    if (rect.right > box.right - edge) next.horizontal = "end";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a measured position, set once before paint
    setPlacement(next);
  }, [panel, anchor]);
  return placement;
}

/* -----------------------------------------------------------------------------
   KEYBOARD
   -------------------------------------------------------------------------- */

const ITEM_SELECTOR = ':scope > li > [role="menuitem"]';

function itemsOf(menu: HTMLElement | null): HTMLElement[] {
  return menu ? Array.from(menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR)) : [];
}

function focusItem(menu: HTMLElement | null, which: "first" | "last" | number) {
  const items = itemsOf(menu);
  if (!items.length) return;
  const index = which === "first" ? 0 : which === "last" ? items.length - 1 : (which + items.length) % items.length;
  items[index].focus();
}

/* -----------------------------------------------------------------------------
   THE PANEL
   -------------------------------------------------------------------------- */

interface PanelProps {
  entries: readonly MenuEntry[];
  id: string;
  labelledBy: string;
  anchor: RefObject<HTMLElement | null>;
  align: "start" | "end";
  /** Where focus goes when the panel opens. */
  focusOnOpen: "first" | "last" | "none";
  /** Closes the menu, and puts focus back on the trigger when asked. */
  closeAll: (returnFocus: boolean) => void;
}

function MenuPanel({ entries, id, labelledBy, anchor, align, focusOnOpen, closeAll }: PanelProps) {
  const panel = useRef<HTMLUListElement>(null);
  const placement = usePlacement(panel, anchor);
  const typed = useRef({ text: "", at: 0 });

  useEffect(() => {
    if (focusOnOpen !== "none") focusItem(panel.current, focusOnOpen);
  }, [focusOnOpen]);

  const indexOfFocused = () => itemsOf(panel.current).indexOf(document.activeElement as HTMLElement);

  function onKeyDown(event: ReactKeyboardEvent<HTMLUListElement>) {
    const i = indexOfFocused();
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusItem(panel.current, i + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusItem(panel.current, i < 0 ? -1 : i - 1);
        break;
      case "Home":
        event.preventDefault();
        focusItem(panel.current, "first");
        break;
      case "End":
        event.preventDefault();
        focusItem(panel.current, "last");
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        closeAll(true);
        break;
      case "Tab":
        // Tab leaves the menu altogether, wherever it goes next.
        closeAll(false);
        break;
      default:
        // Type-ahead: the next item starting with what she typed.
        if (event.key.length === 1 && /\S/.test(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const now = Date.now();
          typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + event.key.toLowerCase(), at: now };
          const items = itemsOf(panel.current);
          const start = Math.max(0, i);
          const order = [...items.slice(start + (typed.current.text.length === 1 ? 1 : 0)), ...items.slice(0, start + 1)];
          order.find((el) => (el.dataset.label ?? "").toLowerCase().startsWith(typed.current.text))?.focus();
        }
    }
  }

  const classes = [
    "menu",
    `menu--${placement.vertical}`,
    `menu--${placement.horizontal === "end" || align === "end" ? "end" : "start"}`,
  ].join(" ");

  return (
    <ul
      ref={panel}
      className={classes}
      id={id}
      role="menu"
      aria-labelledby={labelledBy}
      aria-orientation="vertical"
      onKeyDown={onKeyDown}
      style={placement.maxHeight ? { maxHeight: `${placement.maxHeight}px` } : undefined}
    >
      {entries.map((entry) => {
        const select = () => {
          entry.onSelect();
          closeAll(true);
        };
        return (
          <li key={entry.id} role="none">
            <div
              role="menuitem"
              tabIndex={-1}
              data-label={entry.label}
              className="menu__item"
              onClick={select}
              onKeyDown={(event) => {
                // Enter and Space activate, as the ARIA menu pattern asks; a click does too.
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  select();
                }
              }}
            >
              <span className="menu__mark" aria-hidden="true">
                {entry.icon ? <Icon name={entry.icon} size={16} /> : null}
              </span>
              <span className="menu__label">{entry.label}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* -----------------------------------------------------------------------------
   THE MENU BUTTON
   -------------------------------------------------------------------------- */

export interface DropdownMenuProps {
  /** The trigger's words, which also name the menu. */
  label: string;
  icon?: IconName;
  entries: readonly MenuEntry[];
  /** Which edge of the trigger the panel lines up with. It still flips to
   *  stay on screen. */
  align?: "start" | "end";
  /** Catalogue only: opens with the panel showing. */
  defaultOpen?: boolean;
  /** Catalogue only: draws the panel in the flow under the button instead of
   *  floating over what follows, where it would cover the next example. */
  inline?: boolean;
  /** Catalogue only: shows the trigger in a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/**
 * A menu button: a button that opens a floating panel of choices. It follows
 * the ARIA menu-button pattern: the trigger says it has a menu and whether it
 * is open; the panel is a `menu` of `menuitem`s.
 *
 * Keyboard: Enter, Space or Down opens it on the first item, Up on the last;
 * Up and Down move, Home and End jump, typing a letter jumps to an item;
 * Enter or Space chooses; Escape closes and puts focus back on the button;
 * Tab leaves. A click outside closes it.
 *
 * Written from scratch: no menu library.
 */
export function DropdownMenu({
  label,
  icon,
  entries,
  align = "start",
  defaultOpen = false,
  inline = false,
  demo,
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = useState<null | "first" | "last" | "none">(defaultOpen ? "none" : null);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const triggerId = useId();

  const closeAll = useCallback((returnFocus: boolean) => {
    setOpen(null);
    if (returnFocus) trigger.current?.focus();
  }, []);

  // A press anywhere outside closes it, and leaves focus where she pressed.
  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!wrap.current?.contains(event.target as Node)) closeAll(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open, closeAll]);

  return (
    <div className={["dropdown", inline ? "dropdown--inline" : null, className].filter(Boolean).join(" ")} ref={wrap}>
      <button
        ref={trigger}
        type="button"
        id={triggerId}
        className={["dropdown__trigger", open ? "is-open" : null, demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
        aria-haspopup="menu"
        aria-expanded={Boolean(open)}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(open ? null : "first")}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen("first");
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setOpen("last");
          }
        }}
      >
        {icon ? <Icon name={icon} size={16} /> : null}
        <span>{label}</span>
        <Icon name="chevron" size={16} className="dropdown__chevron" />
      </button>
      {open ? (
        <MenuPanel
          entries={entries}
          id={menuId}
          labelledBy={triggerId}
          anchor={trigger}
          align={align}
          focusOnOpen={open}
          closeAll={closeAll}
        />
      ) : null}
    </div>
  );
}

export default DropdownMenu;
