"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { experimentForPath, experimentHref } from "@/lib/manifest";

/**
 * The safety net under ExecEngine Lite's links. A click on a link inside the
 * page (not the prototype's own dock or hub panel) that would leave Lite for
 * a product page Lite has a copy of goes to the copy instead, and says so in
 * the console, so the link can be fixed where it is made. A link to a page
 * Lite no longer has is let through, with a warning that it leaves Lite.
 */
export function LinkGuard() {
  const router = useRouter();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || !anchor.closest(".chrome")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const experiment = experimentForPath(window.location.pathname);
      if (!experiment || experimentForPath(url.pathname) === experiment) return;
      const href = `${url.pathname}${url.search}${url.hash}`;
      const inside = experimentHref(experiment, href);
      if (inside === href) {
        console.warn(`[${experiment.title}] This link leaves for the real product: ${href}`);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      console.warn(`[${experiment.title}] A link pointed at the real product (${href}); sent to ${inside} instead. Fix it where the link is made.`);
      router.push(inside);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
