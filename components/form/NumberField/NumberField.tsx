"use client";

import { useId } from "react";

export interface NumberFieldProps {
  /** What is being counted. Always required: every control is labelled. */
  label: string;
  /** What she has typed, kept as text so an empty tile stays empty. */
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  /** Catalogue only: shows a state a static page can't reach. */
  demo?: "hover" | "focus";
  className?: string;
}

/**
 * A number she types, with what it counts beside it: the label on the left, a standard text field on the right, one width everywhere so a list of
 * them lines up. In a list the rows touch: 12 above and below each box, between hairlines. Only digits (and commas) are
 * kept, and a phone shows its number pad.
 */
export function NumberField({ label, value, onChange, placeholder = "0", demo, className }: NumberFieldProps) {
  const id = useId();
  return (
    <div className={["number-field", className].filter(Boolean).join(" ")}>
      <span className="number-field__text">
        <label htmlFor={id} id={`${id}-label`}>
          {label}
        </label>
      </span>
      <input
        id={id}
        className={["field__control", "number-field__field", demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        aria-labelledby={`${id}-label`}
        onChange={(event) => onChange(event.target.value.replace(/[^0-9,]/g, ""))}
      />
    </div>
  );
}

export default NumberField;
