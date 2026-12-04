import Link from "next/link";
import { Icon } from "@/components/primitives/Icon";
import { Logo } from "@/components/primitives/Logo";

export interface MenuBarProps {
  /** The menu button, which opens the drawer it controls. */
  menu: { id: string; controls: string; expanded: boolean; label: string; onClick: () => void };
  /** The logo, which goes home. */
  home: { href: string; label: string };
  /** Her initials at the right, the way to Profile. */
  me?: { href: string; label: string; initials: string; current?: boolean };
  /** Stepped aside while she scrolls down. */
  tucked?: boolean;
  /** Brings it back when anything on it takes focus. */
  onFocus?: () => void;
  /** Catalogue only: shows the menu button in a state a static page can't reach. */
  demo?: "hover" | "focus";
}

/** Her first and last initials, or the first two letters of one. */
export const initials = (first?: string, last?: string) => ((first?.trim()[0] ?? "") + (last?.trim()[0] ?? "")).toUpperCase() || "?";

/**
 * The slim bar at the top of every signed-in page on the tablet and phone: the menu button on
 * the left, the logo in the middle, her initials on the right for Profile. It steps aside as she
 * scrolls down and drops back in as she scrolls up.
 */
export function MenuBar({ menu, home, me, tucked, onFocus, demo }: MenuBarProps) {
  return (
    <div className={`lite-bar lite-bar--erik${tucked ? " is-tucked" : ""}`} onFocus={onFocus}>
      <button
        type="button"
        id={menu.id}
        className={demo ? `lite-bar__menu is-${demo}` : "lite-bar__menu"}
        aria-expanded={menu.expanded}
        aria-controls={menu.controls}
        onClick={menu.onClick}
      >
        <Icon name="menu" size={24} />
        <span className="u-visually-hidden">{menu.label}</span>
      </button>
      <Link href={home.href} className="lite-bar__logo" aria-label={home.label}>
        <Logo />
      </Link>
      {me ? (
        <Link href={me.href} className="lite-bar__me" aria-label={me.label} aria-current={me.current ? "page" : undefined}>
          <span aria-hidden="true">{me.initials}</span>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
    </div>
  );
}

export default MenuBar;
