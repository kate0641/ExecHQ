/**
 * Links inside ExecEngine Lite. Lite's pages are copies of the real ones, so
 * every link they make goes through here and lands on Lite's copy of that
 * page. A page cut from Lite (taken out of its manifest entry) has no copy,
 * so a link to it comes back unchanged and the link guard flags it when it
 * is followed. `npm run check:lite` fails on a link in flows/lite that skips
 * these helpers.
 */
import { conceptHref, experimentHref, getFlow } from "@/lib/manifest";

const LITE = getFlow("erik-lite");

/** A product href, moved into Lite. */
export function toLite(href: string): string {
  return LITE ? experimentHref(LITE, href) : href;
}

/** Lite's version of `conceptHref`: the same arguments, Lite's page. */
export function liteHref(flowSlug: string, conceptSlug: string): string {
  return toLite(conceptHref(flowSlug, conceptSlug));
}
