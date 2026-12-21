"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import type { PanelActions } from "@/components/editor/EditPanel";
import { createBlock, getLabel } from "@/components/editor/logic";
import { joinPath } from "@/content/path";
import {
  BLOCK_TYPES,
  BLOCKS,
  type ListField,
  type SimpleField,
} from "@/content/schema";
import type { BlockData } from "@/content/types";
import "./styles.scss";

export interface ListInputProps {
  field: ListField | SimpleField;
  value: unknown;
  path: string;
  actions: PanelActions;
}

/** A list to add to, sort and open, such as cards or a page's blocks */
export default function ListInput({
  field,
  value,
  path,
  actions,
}: ListInputProps) {
  const [isPicking, setIsPicking] = useState(false);
  const items = Array.isArray(value) ? value : [];
  const isBlocks = field.type !== "list";
  const itemLabel = isBlocks ? "Block" : field.itemLabel;
  const isWords = !isBlocks && field.item === "text";

  const getItemLabel = (item: unknown, index: number) => {
    if (!isBlocks) return getLabel(item, `${itemLabel} ${index + 1}`);
    const { type, props } = item as BlockData;
    const words = getLabel(props, "");
    return `${BLOCKS[type].label}${words && `: ${words}`}`;
  };

  return (
    <div className="list-input" role="group" aria-label={field.label}>
      <p className="list-input-label">{field.label}</p>
      {items.length > 0 && (
        <ol className="list-input-items">
          {items.map((item, index) => {
            const label = getItemLabel(item, index);
            return (
              <li key={isBlocks ? item.id : index}>
                {isWords ? (
                  <input
                    aria-label={`${itemLabel} ${index + 1}`}
                    value={item as string}
                    onChange={(e) =>
                      actions.onChange(joinPath(path, index), e.target.value)
                    }
                  />
                ) : (
                  <button
                    type="button"
                    className="list-input-open"
                    onClick={() => actions.onSelect(joinPath(path, index))}
                  >
                    {typeof item?.src === "string" && (
                      <img src={item.src} alt="" />
                    )}
                    <span>{label}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="editor-icon-button"
                  aria-label={`Move ${label} up`}
                  disabled={index === 0}
                  onClick={() => actions.onMove(path, index, -1)}
                >
                  <ArrowUpIcon size={16} weight="bold" />
                </button>
                <button
                  type="button"
                  className="editor-icon-button"
                  aria-label={`Move ${label} down`}
                  disabled={index === items.length - 1}
                  onClick={() => actions.onMove(path, index, 1)}
                >
                  <ArrowDownIcon size={16} weight="bold" />
                </button>
                <button
                  type="button"
                  className="editor-icon-button"
                  aria-label={`Delete ${label}`}
                  onClick={() => actions.onRemove(path, index)}
                >
                  <TrashIcon size={16} weight="bold" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <button
        type="button"
        className="editor-button list-input-add"
        aria-expanded={isBlocks ? isPicking : undefined}
        onClick={() => {
          if (isBlocks) setIsPicking(!isPicking);
          else {
            actions.onInsert(
              path,
              items.length,
              structuredClone((field as ListField).starter),
            );
          }
        }}
      >
        <PlusIcon size={16} weight="bold" aria-hidden="true" />
        Add {itemLabel.toLowerCase()}
      </button>
      {isPicking && (
        <BlockPicker
          onPick={(block) => {
            setIsPicking(false);
            actions.onInsert(path, items.length, block);
          }}
        />
      )}
    </div>
  );
}

/** Buttons for every kind of block */
export function BlockPicker({
  onPick,
}: {
  onPick: (block: BlockData) => void;
}) {
  return (
    <ul className="block-picker" aria-label="Kinds of blocks">
      {BLOCK_TYPES.map((type) => (
        <li key={type}>
          <button
            type="button"
            className="editor-button editor-button-quiet"
            onClick={() => onPick(createBlock(type))}
          >
            {BLOCKS[type].label}
          </button>
        </li>
      ))}
    </ul>
  );
}
