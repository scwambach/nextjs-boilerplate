"use client";

import { useContext, type ReactNode } from "react";
import { addPictureSizes } from "@/utils/picture";
import type { PictureLayout } from "@/utils/types";
import { ScopeContext, useEditable } from "./context";
import { getFieldPath } from "./logic";
import "./styles.scss";

export interface EditableScopeProps {
  /** Which part of the content is inside, e.g. "items.0" */
  field: string;
  aliases?: Record<string, string | null>;
  children: ReactNode;
}

/** Tells the fields inside which part of the content they belong to */
export function EditableScope({
  field,
  aliases,
  children,
}: EditableScopeProps) {
  const path = getFieldPath(useContext(ScopeContext), field);

  return <ScopeContext value={{ path, aliases }}>{children}</ScopeContext>;
}

export interface EditableTextProps {
  field: string;
  children?: ReactNode;
}

/** Words that can be typed over in Edit mode. Visitors get just the words. */
export function EditableText({ field, children }: EditableTextProps) {
  const { tools, path } = useEditable(field);
  const isText = children === undefined || typeof children === "string";

  if (!tools || !isText) return <>{children}</>;
  return <>{tools.renderText(path, children ?? "")}</>;
}

export interface EditableHtmlProps {
  field: string;
  /** Cleaned HTML */
  html: string;
  /** Where the words sit, so their pictures are the right size */
  layout?: PictureLayout;
}

/** Formatted words that can be typed over in Edit mode */
export function EditableHtml({ field, html, layout = {} }: EditableHtmlProps) {
  const { tools, path } = useEditable(field);

  if (tools) return <>{tools.renderHtml(path, html)}</>;
  return (
    <div
      className="editable-html"
      dangerouslySetInnerHTML={{ __html: addPictureSizes(html, layout) }}
    />
  );
}

export interface EditableMarkProps {
  field: string;
  /** Marks a whole block, so its empty space can be clicked too */
  isBlock?: boolean;
  children: ReactNode;
}

/** Something clickable in Edit mode that is changed in the side panel */
export function EditableMark({
  field,
  isBlock = false,
  children,
}: EditableMarkProps) {
  const { tools, path } = useEditable(field);

  if (!tools) return <>{children}</>;
  return (
    <span
      className="editable-mark"
      data-edit-path={path}
      data-edit-kind={isBlock ? "block" : "mark"}
    >
      {children}
    </span>
  );
}
