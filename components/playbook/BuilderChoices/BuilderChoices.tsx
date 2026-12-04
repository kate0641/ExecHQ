export interface BuilderChoice {
  /** The step it answers: 1 to 4. */
  step: number;
  /** The step's question, for the button's name: "What’s it for?". */
  question: string;
  /** What she chose, in a line: "Post · Short post". */
  value: string;
}

export interface BuilderChoicesProps {
  choices: readonly BuilderChoice[];
  /** Opens that step again. */
  onChange: (step: number) => void;
  /** Names the group: "Your choices so far". */
  label: string;
  /** The button's name: "Change What’s it for?: Post · Short post". */
  changeName: (question: string, value: string) => string;
  /** Said after the choices once every step is answered: how to change one. */
  note?: string;
  /** Catalogue only: shows the first choice in a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/**
 * What she has chosen so far in the Workshop, pinned at the top of the builder while she answers the
 * step she is on: one chip per answered step, its number and her answer. Pressing one opens that
 * step again. Nothing is shown until she has answered something.
 */
export function BuilderChoices({ choices, onChange, label, changeName, note, demo, className }: BuilderChoicesProps) {
  if (!choices.length) return null;
  return (
    <fieldset className={["builder-choices", className].filter(Boolean).join(" ")}>
      <legend className="u-visually-hidden">{label}</legend>
      <ul className="builder-choices__list">
        {choices.map((c, i) => (
          <li key={c.step}>
            <button
              type="button"
              className={["builder-choices__chip", i === 0 && demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
              aria-label={changeName(c.question, c.value)}
              onClick={() => onChange(c.step)}
            >
              <span className="builder-choices__step" aria-hidden="true">
                {c.step}
              </span>
              <span className="builder-choices__value">{c.value}</span>
            </button>
          </li>
        ))}
      </ul>
      {note ? <p className="builder-choices__note">{note}</p> : null}
    </fieldset>
  );
}

export default BuilderChoices;
