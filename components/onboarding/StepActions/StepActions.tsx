"use client";

import { Button, type ButtonSize } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";

export interface StepActionsProps {
  primaryLabel: string;
  onPrimary?: () => void;
  primaryDisabled?: boolean;
  /** "submit" when the row closes a form. */
  primaryType?: "button" | "submit";
  /** An icon after the main action's words: Next's chevron. */
  primaryIcon?: IconName;
  /** The way back or out, as a text link (the library's ghost Button): Previous, Cancel, Don't add.
   *  It sits at the left edge and the main action at the right (13 Dec). Omit it where there is none. */
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** An icon before the text link's words: Previous's chevron. */
  secondaryIcon?: IconName;
  /** Words read after the text link by screen readers only, e.g. what Cancel leaves. */
  secondarySrSuffix?: string;
  size?: ButtonSize;
  className?: string;
}

/**
 * The actions at the foot of a step or a form: the main action, and the way back or out as a
 * text link before it. Without a text link, the main action stands alone (full width on the
 * phone, at its own width from tablet up). Cancel is never a filled button (13 Dec).
 */
export function StepActions({
  primaryLabel,
  onPrimary,
  primaryDisabled = false,
  primaryType = "button",
  primaryIcon,
  secondaryLabel,
  onSecondary,
  secondaryIcon,
  secondarySrSuffix,
  size,
  className,
}: StepActionsProps) {
  const paired = secondaryLabel ? "step-actions--paired" : null;
  const classes = ["step-actions", paired, className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      <div className="step-actions__row">
        {secondaryLabel ? (
          <Button variant="ghost" size={size} onClick={onSecondary}>
            {secondaryIcon ? <Icon name={secondaryIcon} size={16} /> : null}
            {secondaryLabel}
            {secondarySrSuffix ? <span className="u-visually-hidden"> {secondarySrSuffix}</span> : null}
          </Button>
        ) : null}
        <Button variant="primary" size={size} type={primaryType} onClick={onPrimary} disabled={primaryDisabled}>
          {primaryLabel}
          {primaryIcon ? <Icon name={primaryIcon} size={16} /> : null}
        </Button>
      </div>
    </div>
  );
}

export default StepActions;
