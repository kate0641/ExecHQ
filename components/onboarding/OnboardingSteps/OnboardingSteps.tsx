/**
 * Onboarding progress: three named parts across the top of the page, each with a thick bar
 * under its name. Done parts and the current one are filled; the current one's name is bold, and the ones to come are muted.
 *
 * The parts: Account (the account and its emailed code), Positioning Statement (the intro and
 * where she is now), and Your Future (where she wants to go, and the statement it builds).
 *
 * It is dark, like the header each page opens with, so it reads as the top of the page. It sits
 * just before GuidePage, not inside it: GuidePage remounts page to page, and the bar must stay put
 * so only the current part's fill moves. It replaces GuidePage's old thin progress line (13 Dec).
 */
export const ONBOARDING_STEPS = ["Account", "Positioning Statement", "Your Future"] as const;

const COPY = {
  label: "Onboarding progress",
  done: "done",
};

export interface OnboardingStepsProps {
  /** The part she is in: 0 Account, 1 Positioning Statement, 2 Your Future. */
  at: number;
}

export function OnboardingSteps({ at }: OnboardingStepsProps) {
  return (
    <nav className="lite-steps" aria-label={COPY.label}>
      <ol className="lite-steps__list">
        {ONBOARDING_STEPS.map((step, index) => {
          const state = index < at ? "is-done" : index === at ? "is-now" : undefined;
          return (
            <li key={step} className={["lite-steps__step", state].filter(Boolean).join(" ")} aria-current={index === at ? "step" : undefined}>
              <span className="lite-steps__name">
                {step}
                {index < at ? <span className="u-visually-hidden">, {COPY.done}</span> : null}
              </span>
              <span className="lite-steps__bar" aria-hidden="true" />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
