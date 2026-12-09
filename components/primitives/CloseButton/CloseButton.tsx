import type { ButtonHTMLAttributes, Ref } from "react";
import { Icon } from "@/components/primitives/Icon";

export interface CloseButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** What it closes, read by screen readers and shown as its tooltip: "Close", "Cancel". */
  label: string;
  /** For returning focus to it. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * The one close button for every sheet, takeover and modal: a flat X in a 44px round tap area,
 * tinted only while pressed (9 Dec; it was a raised white circle). It never sits over a picture,
 * so it needs no backing. Where it sits is the caller's: pass a class for placement only.
 *
 * `className` is merged so the catalogue can pass `is-hover` / `is-focus` / `is-active`, which
 * sit on the same rules as the real `:hover` / `:focus-visible` / `:active`.
 */
export function CloseButton({ label, className, type = "button", ...rest }: CloseButtonProps) {
  return (
    <button {...rest} type={type} className={["close-btn", className].filter(Boolean).join(" ")} title={label}>
      <Icon name="close" size={20} />
      <span className="u-visually-hidden">{label}</span>
    </button>
  );
}

export default CloseButton;
