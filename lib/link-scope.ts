"use client";

/**
 * Keeps links inside an experiment. On a page inside one (ExecEngine Lite,
 * at /lite/…), a link to a product page goes to the experiment's copy of it
 * instead; anywhere else, links are left as they are.
 *
 * Shared code that hands out links (the Playbook links, what comes next after
 * an outcome, the navigation's assistant) passes them through this, so the
 * same code serves the real product and the experiment.
 */
import { useCallback } from "react";
import { usePathname } from "next/navigation";
import { experimentForPath, experimentHref } from "@/lib/manifest";

export function useScopedHref(): (href: string) => string {
  const experiment = experimentForPath(usePathname() ?? "");
  return useCallback(
    (href: string) => (experiment ? experimentHref(experiment, href) : href),
    [experiment]
  );
}
