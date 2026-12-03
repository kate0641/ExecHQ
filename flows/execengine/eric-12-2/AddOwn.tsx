"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/form/Input";
import { ToggleGroup } from "@/components/form/ToggleGroup";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { LIBRARY_PANE_COPY } from "@/mock/eric";

const C = LIBRARY_PANE_COPY.add;

/** Something she added to her library herself: a file or a link, with tags and a note. */
export interface OwnItem {
  id: string;
  kind: "file" | "link";
  title: string;
  /** The file's name, or the web address. */
  source: string;
  tags: string[];
  note: string;
  addedOn: string;
}

const URL_PATTERN = /^https?:\/\/\S+\.\S+/i;

/** "https://www.adweek.com/a/b" → "adweek.com/a/b", for a name when she gives none. */
const shortLink = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

/**
 * Add your own (Kate 3 Dec): a file or a link, a name, tags and a note, kept in the Content Library
 * beside what she made. Nothing is read yet; later ExecEngine reads what she adds and suggests from it.
 */
export function AddOwn({ today, onAdd, onCancel }: { today: string; onAdd: (item: OwnItem) => void; onCancel: () => void }) {
  const [kind, setKind] = useState<"file" | "link">("file");
  const [file, setFile] = useState("");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ file?: string; url?: string }>({});
  const fileInput = useRef<HTMLInputElement>(null);

  function submit() {
    const next = {
      file: kind === "file" && !file ? C.fileMissing : undefined,
      url: kind === "link" ? (!url.trim() ? C.urlMissing : URL_PATTERN.test(url.trim()) ? undefined : C.urlInvalid) : undefined,
    };
    setErrors(next);
    if (next.file) {
      document.getElementById("add-own-choose")?.focus();
      return;
    }
    if (next.url) return;
    const source = kind === "file" ? file : url.trim();
    onAdd({
      id: `own-${Date.now()}`,
      kind,
      title: title.trim() || (kind === "file" ? file.replace(/\.[^.]+$/, "") : shortLink(source)),
      source,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      note: note.trim(),
      addedOn: today,
    });
  }

  return (
    <form
      className="add-own"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="add-own__head">
        <h2 className="add-own__heading" id="add-own-heading">
          {C.heading}
        </h2>
        <p className="eric-section__text">{C.lead}</p>
      </div>

      <ToggleGroup
        label={C.kind}
        value={kind}
        onChange={(v) => {
          setKind(v as "file" | "link");
          setErrors({});
        }}
        options={[
          { value: "file", label: C.file, icon: <Icon name="upload" size={16} /> },
          { value: "link", label: C.link, icon: <Icon name="link" size={16} /> },
        ]}
      />

      {kind === "file" ? (
        <div className="add-own__file">
          <input
            ref={fileInput}
            type="file"
            className="u-visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              setFile(event.target.files?.[0]?.name ?? "");
              setErrors({});
            }}
          />
          <Button
            id="add-own-choose"
            variant="secondary"
            onClick={() => fileInput.current?.click()}
            aria-describedby="add-own-file"
          >
            <Icon name="upload" size={16} />
            {file ? C.chooseAgain : C.choose}
          </Button>
          <output id="add-own-file" className={errors.file ? "add-own__file-name add-own__file-name--error" : "add-own__file-name"}>
            {errors.file ?? (file || C.noFile)}
          </output>
        </div>
      ) : (
        <Input label={C.url} hint={C.urlHint} type="url" inputMode="url" autoComplete="url" value={url} error={errors.url} onChange={(e) => setUrl(e.target.value)} />
      )}

      <Input label={C.title} hint={C.titleHint} value={title} onChange={(e) => setTitle(e.target.value)} />
      <Input label={C.tags} hint={C.tagsHint} value={tags} onChange={(e) => setTags(e.target.value)} />
      <Input label={C.note} hint={C.noteHint} multiline rows={3} value={note} onChange={(e) => setNote(e.target.value)} />

      <p className="add-own__later">
        <Icon name="spark" size={16} />
        {C.later}
      </p>

      <div className="add-own__actions">
        <Button type="submit">{C.save}</Button>
        <Button variant="secondary" onClick={onCancel}>
          {C.cancel}
        </Button>
      </div>
    </form>
  );
}
