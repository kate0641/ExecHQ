"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { Sheet } from "@/components/layout/Sheet";
import { PLAN_GIVES } from "@/flows/lite/onboarding/NorthStar";
import { useLoop } from "@/lib/loop-store";
import { useNorthStar, WELCOME_PARAM } from "./welcome";

/**
 * ExecEngine Lite: Get started lands on her plan (Kate, 2 Dec), and the plan opens on a welcome, in
 * the modal Check your email uses: her north star, and the three things the plan gives her, each
 * with what it means here. Closing it leaves her on the plan, at her first move.
 */
const COPY = {
  kicker: "Your plan",
  title: "Your plan is ready",
  from: "Built from your north star",
  gives: [
    { icon: "target", line: "Your first move is on this page. Do it, put it on your plan, or talk it through." },
    { icon: "lightbulb", line: "Each morning’s Briefing, and the signals that matter to where you’re going." },
    { icon: "calendar", line: "At the end of each week, ExecEngine talks through what went well and what didn’t, and adjusts your plan." },
  ] satisfies { icon: IconName; line: string }[],
  go: "See my plan",
  close: "Close",
};

export function PlanWelcome() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const loop = useLoop();
  const saved = useNorthStar();
  const open = params.get(WELCOME_PARAM) === "1";
  // Her statement as onboarding closed it; without it, her direction in the same voice.
  const statement = saved?.statement || `I want to ${loop.account.direction.charAt(0).toLowerCase()}${loop.account.direction.slice(1)}.`;

  const close = () => router.replace(pathname, { scroll: false });
  const headingId = "plan-welcome-heading";

  return (
    <Sheet open={open} onClose={close} label={COPY.title} className="sheet--modal lite-welcome">
      <button type="button" className="lite-modal__close" title={COPY.close} onClick={close}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{COPY.close}</span>
      </button>
      <p className="t-eyebrow lite-modal__kicker">{COPY.kicker}</p>
      <h2 className="lite-modal__title" id={headingId} tabIndex={-1}>
        {COPY.title}
      </h2>
      <figure className="lite-welcome__star">
        <figcaption className="lite-welcome__from">{COPY.from}</figcaption>
        <blockquote className="lite-welcome__statement">
          <p>{statement}</p>
        </blockquote>
      </figure>
      <ul className="lite-welcome__gives">
        {PLAN_GIVES.map((give, i) => (
          <li key={give} className="lite-welcome__give">
            <span className="lite-welcome__icon" aria-hidden="true">
              <Icon name={COPY.gives[i].icon} size={20} />
            </span>
            <span className="lite-welcome__text">
              <strong className="lite-welcome__name">{give}</strong>
              <span className="lite-welcome__line">{COPY.gives[i].line}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="lite-modal__actions">
        <Button variant="primary" fullWidth onClick={close}>
          {COPY.go}
        </Button>
      </div>
    </Sheet>
  );
}
