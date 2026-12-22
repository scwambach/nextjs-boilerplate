"use client";

import { CaretDownIcon, PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";
import type { PanelActions } from "@/components/editor/EditPanel";
import { getLabel } from "@/components/editor/logic";
import { joinPath } from "@/content/path";
import { COLLECTIONS, type EntriesField } from "@/content/schema";
import { toggleId } from "./logic";
import "./styles.scss";

export interface EntryPickerProps {
  field: EntriesField;
  value: unknown;
  path: string;
  actions: PanelActions;
}

/** A dropdown to pick several authors or people. Click a picked name to edit it. */
export default function EntryPicker({
  field,
  value,
  path,
  actions,
}: EntryPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const { label, itemLabel } = COLLECTIONS[field.from];
  const entries = actions.content[field.from].map((entry, index) => ({
    id: entry.id,
    name: getLabel(entry, itemLabel),
    path: joinPath(field.from, index),
  }));
  // Someone who was deleted may still be in the saved ids
  const picked = (Array.isArray(value) ? (value as string[]) : []).flatMap(
    (id) => entries.find((entry) => entry.id === id) ?? [],
  );
  const ids = picked.map(({ id }) => id);
  const toggle = (id: string) => actions.onChange(path, toggleId(ids, id));

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [isOpen]);

  return (
    <div className="entry-picker" role="group" aria-label={field.label}>
      <p className="entry-picker-label">{field.label}</p>
      <div
        ref={ref}
        className="entry-picker-select"
        onKeyDown={(e) => {
          if (e.key !== "Escape" || !isOpen) return;
          setIsOpen(false);
          toggleRef.current?.focus();
        }}
      >
        <button
          ref={toggleRef}
          type="button"
          className="entry-picker-toggle"
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          onClick={() => setIsOpen(!isOpen)}
        >
          {picked.length > 0 ? `${picked.length} selected` : field.emptyLabel}
          <CaretDownIcon size={16} weight="bold" aria-hidden="true" />
        </button>
        {isOpen && (
          <ul id={menuId} className="entry-picker-menu">
            {entries.map(({ id, name }) => (
              <li key={id}>
                <label>
                  <input
                    type="checkbox"
                    checked={ids.includes(id)}
                    onChange={() => toggle(id)}
                  />
                  {name}
                </label>
              </li>
            ))}
            {entries.length === 0 && (
              <li className="entry-picker-empty">
                {label} is empty, so add someone there first.
              </li>
            )}
          </ul>
        )}
      </div>
      {picked.length > 0 && (
        <ul className="entry-picker-picked">
          {picked.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                className="entry-picker-open"
                aria-label={`Edit ${entry.name}`}
                title={`Edit ${entry.name}`}
                onClick={() => actions.onSelect(entry.path)}
              >
                <span>{entry.name}</span>
                <PencilSimpleIcon size={16} weight="bold" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="editor-icon-button"
                aria-label={`Unselect ${entry.name}`}
                title={`Unselect ${entry.name}`}
                onClick={() => toggle(entry.id)}
              >
                <XIcon size={16} weight="bold" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
