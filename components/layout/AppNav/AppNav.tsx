import Link from "next/link";
import type { NavDestination } from "@/lib/manifest";

export interface AppNavProps {
  destinations: NavDestination[];
  currentFlow: string;
  label: string;
}

/**
 * The signed-in navigation of the `app` chrome: a top bar on web and tablet, a tab bar on
 * mobile. The ExecEngine MVP draws its own menu and hides this one.
 */
export function AppNav({ destinations, currentFlow, label }: AppNavProps) {
  return (
    <div className="app-nav">
      <nav className="chrome__nav" aria-label={label}>
        <ul className="chrome__nav-list">
          {destinations.map((item) => (
            <li className="chrome__nav-item" key={item.flowSlug}>
              <Link href={item.href} className="chrome__nav-link" aria-current={item.flowSlug === currentFlow ? "page" : undefined}>
                <span className="u-bold-hold" data-label={item.label}>
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default AppNav;
