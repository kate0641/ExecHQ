import { Icon } from "@/components/primitives/Icon";

export interface DraftRingProps {
  /** How much of the builder she has answered, 0 to 1. */
  value: number;
  /** Said to screen readers in place of the picture: "2 of 4 steps answered". */
  label: string;
  className?: string;
}

/**
 * Where her draft will appear, before it is written: a ring that fills as she answers the builder,
 * a spark in the middle, a check once every step is answered.
 */
export function DraftRing({ value, label, className }: DraftRingProps) {
  const fill = Math.max(0, Math.min(value, 1));
  return (
    <div className={["studio-fill", fill >= 1 ? "is-ready" : null, className].filter(Boolean).join(" ")}>
      <p className="u-visually-hidden">{label}</p>
      <svg className="studio-fill__ring" viewBox="0 0 120 120" aria-hidden="true">
        <circle className="studio-fill__track" cx="60" cy="60" r="52" />
        <circle className="studio-fill__bar" cx="60" cy="60" r="52" pathLength={100} style={{ strokeDashoffset: 100 - fill * 100 }} />
      </svg>
      <Icon name={fill >= 1 ? "check" : "spark"} size={28} />
    </div>
  );
}

export default DraftRing;
