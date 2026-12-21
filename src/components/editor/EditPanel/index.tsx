"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  CopyIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import FieldInput, { FieldInputs } from "@/components/editor/FieldInput";
import { BlockPicker } from "@/components/editor/ListInput";
import { copyItem, type Crumb } from "@/components/editor/logic";
import { getAt, splitPath } from "@/content/path";
import type { Data, SiteContent } from "@/content/types";
import { findFieldElement } from "./logic";
import "./styles.scss";

/** Everything the panel's fields can do */
export interface PanelActions {
  content: SiteContent;
  uploads: string[];
  onUpload: (src: string) => void;
  onSelect: (path: string) => void;
  onChange: (path: string, value: unknown) => void;
  onInsert: (list: string, index: number, item: unknown) => void;
  onMove: (list: string, index: number, step: -1 | 1) => void;
  onRemove: (list: string, index: number) => void;
}

export interface EditPanelProps {
  crumbs: Crumb[];
  /** Exact field that was clicked */
  selectedPath: string;
  actions: PanelActions;
  onCopyEntry: (path: string) => void;
  onRemoveEntry: (path: string) => void;
}

/** Shows the fields for whatever is selected on the page */
export default function EditPanel({
  crumbs,
  selectedPath,
  actions,
  onCopyEntry,
  onRemoveEntry,
}: EditPanelProps) {
  const ref = useRef<HTMLElement>(null);
  const [pickingAt, setPickingAt] = useState<string | null>(null);
  const { content } = actions;
  const crumb = crumbs[crumbs.length - 1];
  // A whole page, event or part of the site, like "events.0"
  const isEntry = crumb.path.split(".").length === 2;
  const isSiteSection = isEntry && crumb.path.startsWith("site.");
  const isBlock = crumb.path !== crumb.dataPath;
  const { list, index } = splitPath(crumb.path);
  const items = getAt(content, list);
  const count = Array.isArray(items) ? items.length : 0;

  // Points out the field that was clicked on the page
  useEffect(() => {
    const field = ref.current && findFieldElement(ref.current, selectedPath);
    if (!field) {
      ref.current?.scrollTo({ top: 0 });
      return;
    }
    field.classList.add("field-input-active");
    field.scrollIntoView({ block: "nearest" });
    return () => field.classList.remove("field-input-active");
  }, [selectedPath]);

  return (
    <aside ref={ref} className="edit-panel" aria-label="Edit">
      <nav aria-label="What you are editing">
        <ol className="edit-panel-crumbs">
          {crumbs.map((item, i) => (
            <li key={item.path}>
              {i < crumbs.length - 1 ? (
                <button
                  type="button"
                  onClick={() => actions.onSelect(item.path)}
                >
                  {item.label}
                </button>
              ) : (
                <h2 aria-current="true">{item.label}</h2>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {!isSiteSection && (
        <div className="edit-panel-tools">
          {!isEntry && (
            <>
              <button
                type="button"
                className="editor-icon-button"
                aria-label="Move earlier"
                title="Move earlier"
                disabled={index === 0}
                onClick={() => actions.onMove(list, index, -1)}
              >
                <ArrowUpIcon size={18} weight="bold" />
              </button>
              <button
                type="button"
                className="editor-icon-button"
                aria-label="Move later"
                title="Move later"
                disabled={index === count - 1}
                onClick={() => actions.onMove(list, index, 1)}
              >
                <ArrowDownIcon size={18} weight="bold" />
              </button>
            </>
          )}
          <button
            type="button"
            className="editor-icon-button"
            aria-label="Make a copy"
            title="Make a copy"
            onClick={() =>
              isEntry
                ? onCopyEntry(crumb.path)
                : actions.onInsert(
                    list,
                    index + 1,
                    copyItem(getAt(content, crumb.path)),
                  )
            }
          >
            <CopyIcon size={18} weight="bold" />
          </button>
          <button
            type="button"
            className="editor-icon-button"
            aria-label="Delete"
            title="Delete"
            onClick={() =>
              isEntry
                ? onRemoveEntry(crumb.path)
                : actions.onRemove(list, index)
            }
          >
            <TrashIcon size={18} weight="bold" />
          </button>
          {isBlock && (
            <button
              type="button"
              className="editor-button"
              aria-expanded={pickingAt === crumb.path}
              onClick={() =>
                setPickingAt(pickingAt === crumb.path ? null : crumb.path)
              }
            >
              <PlusIcon size={16} weight="bold" aria-hidden="true" />
              Add block below
            </button>
          )}
        </div>
      )}
      {isBlock && pickingAt === crumb.path && (
        <BlockPicker
          onPick={(block) => {
            setPickingAt(null);
            actions.onInsert(list, index + 1, block);
          }}
        />
      )}

      {crumb.single ? (
        <FieldInput
          key={crumb.path}
          field={{ ...crumb.single, required: true }}
          value={getAt(content, crumb.path)}
          path={crumb.path}
          actions={actions}
        />
      ) : (
        <FieldInputs
          fields={crumb.fields}
          data={(getAt(content, crumb.dataPath) as Data | undefined) ?? {}}
          path={crumb.dataPath}
          actions={actions}
        />
      )}
    </aside>
  );
}
