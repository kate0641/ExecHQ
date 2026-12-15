import Link from "next/link";
import type { IconName } from "@/components/primitives/Icon";
import { Icon } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";
import { Disc } from "@/components/primitives/Disc";

export interface MenuDrawerItem {
  id: string;
  href: string;
  label: string;
  /** A line on what's inside, under the name, as in the desktop menu. */
  detail?: string;
  icon: IconName;
}

export interface MenuDrawerProps {
  /** For the menu button's aria-controls, and for moving focus in. */
  id: string;
  label: string;
  closeLabel: string;
  items: readonly MenuDrawerItem[];
  /** The page showing, marked in the list. */
  currentId?: string;
  /** Slid in; drawn a frame after it opens so it slides, and slid away before it is taken off. */
  shown: boolean;
  onClose: () => void;
  /** She picked a page. */
  onPick?: () => void;
  /** Catalogue only: shown in place rather than over the screen. */
  inline?: boolean;
  /** Catalogue only: shows the first link in a state a static page can't reach. */
  demo?: "hover" | "focus";
}

/**
 * The drawer the menu button opens, from the left, over a scrim: the logo, a close button and
 * the pages. The page showing is marked. Its close button is flat, not CloseButton: on the plain
 * panel a raised circle would hardly show. The caller makes it modal: focus in, Tab kept inside,
 * Escape closes, the page behind inert.
 */
export function MenuDrawer({ id, label, closeLabel, items, currentId, shown, onClose, onPick, inline, demo }: MenuDrawerProps) {
  return (
    <div className={["lite-menu", inline ? "lite-menu--inline" : null, shown ? "is-shown" : null].filter(Boolean).join(" ")}>
      <button type="button" className="lite-menu__scrim" tabIndex={-1} aria-hidden="true" onClick={onClose} />
      <nav className="lite-menu__panel" id={id} aria-label={label}>
        <div className="lite-menu__head">
          <Logo />
          <button type="button" className="lite-menu__close" onClick={onClose}>
            <Icon name="close" size={20} />
            <span className="u-visually-hidden">{closeLabel}</span>
          </button>
        </div>
        <ul className="lite-menu__list">
          {items.map((item, i) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className={demo && i === 0 ? `lite-menu__link is-${demo}` : "lite-menu__link"}
                aria-current={item.id === currentId ? "page" : undefined}
                onClick={onPick}
              >
                {/* The same gradient disc as the desktop menu, at every size (15 Dec). */}
                <Disc tone="primary" icon={item.icon} />
                <span className="lite-menu__text">
                  <span>{item.label}</span>
                  {item.detail ? <span className="lite-menu__detail">{item.detail}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default MenuDrawer;
