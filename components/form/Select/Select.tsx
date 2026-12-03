"use client";

import { useId, type SelectHTMLAttributes } from "react";
import { Icon } from "@/components/primitives/Icon";

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "children"> {
  /** Always required: every control in this prototype is labelled. */
  label: string;
  hint?: string;
  error?: string;
  labelHidden?: boolean;
  /** The choices, as their own labels. */
  options: readonly string[];
  /** The empty first option, shown until one is chosen ("Choose one"). Without it the first option is chosen. */
  placeholder?: string;
}

/**
 * A drop-down of choices, on the platform's own select, so the keyboard, the screen reader and the
 * phone's picker all come from the browser. Dressed as the text field, with a chevron at the end.
 */
export function Select({ label, hint, error, labelHidden = false, options, placeholder, className, disabled, ...rest }: SelectProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div className={`field${disabled ? " field--disabled" : ""}`}>
      <label htmlFor={id} className={labelHidden ? "u-visually-hidden" : "field__label"}>
        {label}
      </label>
      {hint ? (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      ) : null}
      <div className="select">
        <select
          {...rest}
          id={id}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={["field__control select__control", error ? "field__control--error" : null, className].filter(Boolean).join(" ")}
        >
          {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <Icon name="chevron" size={16} className="select__chevron" />
      </div>
      {error ? (
        <p id={errorId} className="field__error">
          <span className="u-visually-hidden">Error: </span>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default Select;
