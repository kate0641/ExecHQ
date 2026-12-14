"use client";

import { useId } from "react";
import { Switch } from "@/components/form/Switch";
import { Icon, type IconName } from "@/components/primitives/Icon";

interface RowBase {
  /** Optional: the You group has none. */
  icon?: IconName;
  label: string;
  /** A line under the label, e.g. what a switch does right now. */
  description?: string;
  /** Catalogue only: `is-hover`, `is-focus`, `is-active`. */
  className?: string;
  /** For moving focus to the row, e.g. after it replaces another. */
  id?: string;
}

/** Opens a detail: the detail pane beside the list. */
export interface OpenRowProps extends RowBase {
  kind?: "open";
  /** The current value, at the end of the row. */
  value?: string;
  /** The button's accessible name when it should say what it acts on
   *  ("Add a backup email") rather than read out its label and value. */
  name?: string;
  onOpen?: () => void;
  /** Its detail is the one showing in the web pane. */
  current?: boolean;
}

/** Does something at once, with no detail to open: a download, say. The value
 *  at the end says what it does, or that it is working. */
export interface ActionRowProps extends RowBase {
  kind: "action";
  value?: string;
  onAction: () => void;
  /** Working: the value says so, and the row is held until it finishes. It keeps
   *  focus (aria-disabled, not disabled), so the keyboard isn't thrown back to the page. */
  busy?: boolean;
}

/** A value that can be read here but is changed nowhere, e.g. the email. */
export interface StaticRowProps extends RowBase {
  kind: "static";
  value: string;
  /** How the value is read aloud, when what shows would read badly (masked dots, say). */
  valueLabel?: string;
}

/** A setting that takes effect at once. */
export interface SwitchRowProps extends RowBase {
  kind: "switch";
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export type SettingsRowProps = OpenRowProps | ActionRowProps | StaticRowProps | SwitchRowProps;

/**
 * One row of a SettingsGroup: an optional icon, a label, and whatever the row does
 * at its end — a value and a chevron, a switch, or a value for an action that
 * happens at once.
 */
export function SettingsRow(props: SettingsRowProps) {
  const labelId = useId();
  const descriptionId = useId();
  const { icon, label, description, className, id } = props;
  const kind = props.kind ?? "open";
  const classes = ["settings-row", `settings-row--${kind}`, className].filter(Boolean).join(" ");

  const text = (
    <span className="settings-row__text">
      <span className="settings-row__label" id={labelId}>
        <span className="u-bold-hold" data-label={label}>{label}</span>
      </span>
      {description ? (
        <span className="settings-row__description" id={descriptionId}>
          {description}
        </span>
      ) : null}
    </span>
  );
  const mark = icon ? (
    <span className="settings-row__icon">
      <Icon name={icon} size={20} />
    </span>
  ) : null;

  if (props.kind === "switch") {
    return (
      <div className={classes} id={id}>
        {mark}
        {text}
        <Switch
          checked={props.checked}
          onChange={props.onChange}
          aria-labelledby={labelId}
          aria-describedby={description ? descriptionId : undefined}
        />
      </div>
    );
  }

  if (props.kind === "static") {
    return (
      <div className={classes} id={id}>
        {mark}
        {text}
        {props.valueLabel ? (
          <span className="settings-row__value">
            <span aria-hidden="true">{props.value}</span>
            <span className="u-visually-hidden">{props.valueLabel}</span>
          </span>
        ) : (
          <span className="settings-row__value">{props.value}</span>
        )}
      </div>
    );
  }

  if (props.kind === "action") {
    return (
      <button
        type="button"
        id={id}
        className={classes.replace("settings-row--action", "settings-row--open settings-row--action")}
        aria-disabled={props.busy ? "true" : undefined}
        onClick={props.busy ? undefined : props.onAction}
      >
        {mark}
        {text}
        {props.value ? <span className="settings-row__value">{props.value}</span> : null}
      </button>
    );
  }

  const { value, onOpen, current, name } = props;
  return (
    <button
      type="button"
      id={id}
      className={classes}
      onClick={onOpen}
      aria-current={current ? "true" : undefined}
      aria-label={name}
      aria-describedby={name && description ? descriptionId : undefined}
      data-detail-row
    >
      {mark}
      {text}
      {value ? <span className="settings-row__value">{value}</span> : null}
      <span className="settings-row__chevron">
        <Icon name="chevron" size={16} />
      </span>
    </button>
  );
}

export default SettingsRow;
