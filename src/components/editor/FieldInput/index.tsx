"use client";

import { useState } from "react";
import ImageInput from "@/components/editor/ImageInput";
import ListInput from "@/components/editor/ListInput";
import RichInput from "@/components/editor/RichInput";
import type { PanelActions } from "@/components/editor/EditPanel";
import { getOtherSlugs } from "@/components/editor/logic";
import { ICON_NAMES } from "@/content/icons";
import type { SavedImage } from "@/content/images";
import { joinPath } from "@/content/path";
import type { Field } from "@/content/schema";
import { getFreeSlug, slugify } from "@/content/slug";
import type { Data } from "@/content/types";
import { isShown, readNumber } from "./logic";
import "./styles.scss";

export interface FieldInputProps {
  field: Field;
  value: unknown;
  path: string;
  actions: PanelActions;
}

/** Saves an address when you leave the box, so half-typed ones aren't used */
function SlugInput({ field, value, path, actions }: FieldInputProps) {
  const [text, setText] = useState<string | null>(null);

  const save = () => {
    if (text === null) return;
    const match = /^(pages|posts)\.(\d+)\.slug$/.exec(path);
    const slug = match
      ? getFreeSlug(
          text,
          getOtherSlugs(
            actions.content,
            match[1] as "pages" | "posts",
            Number(match[2]),
          ),
        )
      : slugify(text);
    actions.onChange(path, slug || undefined);
    setText(null);
  };

  return (
    <label>
      {field.label}
      <input
        value={text ?? (value as string | undefined) ?? ""}
        autoCapitalize="none"
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
        }}
      />
    </label>
  );
}

/** Keeps what you typed while it isn't a finished number, like "-" or "1." */
function NumberInput({ field, value, path, actions }: FieldInputProps) {
  const [text, setText] = useState<string | null>(null);

  return (
    <label>
      {field.label}
      <input
        inputMode="decimal"
        value={text ?? String(value ?? "")}
        onChange={(e) => {
          setText(e.target.value);
          const number = readNumber(e.target.value);
          // An empty number would break the page, so keep the old one for now
          if (number !== undefined || !field.required) {
            actions.onChange(path, number);
          }
        }}
        onBlur={() => setText(null)}
      />
    </label>
  );
}

function FieldControl(props: FieldInputProps) {
  const { field, value, path, actions } = props;
  const { onChange } = actions;
  const text = (value as string | undefined) ?? "";

  switch (field.type) {
    case "text":
    case "url":
    case "date":
    case "time":
      return (
        <label>
          {field.label}
          <input
            type={field.type === "url" ? "text" : field.type}
            value={text}
            onChange={(e) => {
              // A cleared date would leave a hole in the page
              const isHole =
                field.required &&
                (field.type === "date" || field.type === "time");
              if (e.target.value || !isHole) onChange(path, e.target.value);
            }}
          />
        </label>
      );
    case "textarea":
      return (
        <label>
          {field.label}
          <textarea
            rows={3}
            value={text}
            onChange={(e) => onChange(path, e.target.value)}
          />
        </label>
      );
    case "rich":
      return (
        <RichInput
          label={field.label}
          path={path}
          value={text}
          onChange={onChange}
        />
      );
    case "slug":
      return <SlugInput {...props} />;
    case "number":
      return <NumberInput {...props} />;
    case "checkbox":
      return (
        <label>
          <input
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(path, e.target.checked || undefined)}
          />
          {field.label}
        </label>
      );
    case "select":
      return (
        <label>
          {field.label}
          <select
            value={String(value ?? "")}
            onChange={(e) =>
              onChange(
                path,
                field.options.find(
                  (option) => String(option.value) === e.target.value,
                )?.value,
              )
            }
          >
            {field.emptyLabel && <option value="">{field.emptyLabel}</option>}
            {field.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      );
    case "icon":
      return (
        <label>
          {field.label}
          <select
            value={text}
            onChange={(e) => onChange(path, e.target.value || undefined)}
          >
            <option value="">None</option>
            {ICON_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      );
    case "image":
      return (
        <ImageInput
          label={field.label}
          value={value as SavedImage | undefined}
          uploads={actions.uploads}
          onUpload={actions.onUpload}
          onChange={(image) => onChange(path, image)}
          canRemove={!field.required}
        />
      );
    case "people": {
      const ids = (value as string[] | undefined) ?? [];
      return (
        <fieldset className="field-input-people">
          <legend>{field.label}</legend>
          {actions.content.people.map(({ id, name }) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={ids.includes(id)}
                onChange={(e) =>
                  onChange(
                    path,
                    e.target.checked
                      ? [...ids, id]
                      : ids.filter((item) => item !== id),
                  )
                }
              />
              {name}
            </label>
          ))}
        </fieldset>
      );
    }
    case "object":
      return (
        <fieldset className="field-input-object">
          <legend>{field.label}</legend>
          <FieldInputs
            fields={field.fields}
            data={(value as Data | undefined) ?? {}}
            path={path}
            actions={actions}
          />
          {value !== undefined && (
            <button
              type="button"
              className="editor-button editor-button-quiet"
              onClick={() => onChange(path, undefined)}
            >
              Remove {field.label.toLowerCase()}
            </button>
          )}
        </fieldset>
      );
    case "list":
    case "blocks":
      return <ListInput {...props} field={field} />;
  }
}

/** One field in the panel */
export default function FieldInput(props: FieldInputProps) {
  const { field, path } = props;
  return (
    <div className="field-input" data-field-path={path}>
      <FieldControl {...props} />
      {field.help && <p className="field-input-help">{field.help}</p>}
    </div>
  );
}

export interface FieldInputsProps {
  fields: Field[];
  data: Data;
  path: string;
  actions: PanelActions;
}

/** All the fields of a block, item or entry */
export function FieldInputs({ fields, data, path, actions }: FieldInputsProps) {
  return (
    <>
      {fields
        .filter((field) => isShown(field, data))
        .map((field) => {
          const fieldPath = joinPath(path, field.name);
          return (
            <FieldInput
              key={fieldPath}
              field={field}
              value={data[field.name]}
              path={fieldPath}
              actions={actions}
            />
          );
        })}
    </>
  );
}
