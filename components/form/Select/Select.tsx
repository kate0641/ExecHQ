"use client";

import { useId, type SelectHTMLAttributes } from "react";
import { Icon } from "@/components/primitives/Icon";

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "children"> {
  /** Always required: every control in this prototype is labelled. */
  label: string;
  /** The choices, as their own labels. */
  options: readonly string[];
  /** The empty first option, shown until one is chosen ("Choose one"). Without it the first option is chosen. */
  placeholder?: string;
}

/**
 * A drop-down of choices, on the platform's own select, so the keyboard, the screen reader and the
 * phone's picker all come from the browser. Dressed as the text field, with a chevron at the end.
 */
export function Select({ label, options, placeholder, className, disabled, ...rest }: SelectProps) {
  const id = useId();

  return (
    <div className={`field${disabled ? " field--disabled" : ""}`}>
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <div className="select">
        <select
          {...rest}
          id={id}
          disabled={disabled}
          className={["field__control select__control", className].filter(Boolean).join(" ")}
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
    </div>
  );
}

export default Select;
