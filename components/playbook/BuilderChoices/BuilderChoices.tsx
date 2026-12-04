export interface BuilderChoice {
  /** The step it answers: 1 to 4. */
  step: number;
  /** The step's question, for the link's name: "What’s it for?". */
  question: string;
  /** What she chose, in a line: "Post · Short post". */
  value: string;
}

export interface BuilderChoicesProps {
  /** Her answers so far, in step order. */
  choices: readonly BuilderChoice[];
  /** The step she is on; 0 once every step is answered and the draft is written. */
  current: number;
  /** How many steps there are. */
  total: number;
  /** Opens that step again. */
  onChange: (step: number) => void;
  /** Names the group: "Your choices so far". */
  label: string;
  /** The link's name: "Change What’s it for? Post · Short post". */
  changeName: (question: string, value: string) => string;
  /** Said under her answers once every step is answered: how to change one. */
  note?: string;
  /** Catalogue only: shows the first answer in a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/**
 * Over the Workshop's one open step: a bar of one part per step (answered, the one she is on,
 * still to come) and her answers as a line of links. Pressing an answer opens that step again.
 */
export function BuilderChoices({ choices, current, total, onChange, label, changeName, note, demo, className }: BuilderChoicesProps) {
  const answered = new Set(choices.map((c) => c.step));
  return (
    <fieldset className={["builder-choices", className].filter(Boolean).join(" ")}>
      <legend className="u-visually-hidden">{label}</legend>
      <div className="builder-choices__bar" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
          <span key={n} className={`builder-choices__seg${n === current ? " is-on" : answered.has(n) ? " is-done" : ""}`} />
        ))}
      </div>
      {choices.length ? (
        <ul className="builder-choices__list">
          {choices.map((c, i) => (
            <li key={c.step}>
              <button
                type="button"
                className={["builder-choices__chip", i === 0 && demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
                aria-label={changeName(c.question, c.value)}
                onClick={() => onChange(c.step)}
              >
                {c.value}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {note ? <p className="builder-choices__note">{note}</p> : null}
    </fieldset>
  );
}

export default BuilderChoices;
