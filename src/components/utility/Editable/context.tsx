"use client";

import { createContext, useContext, type ReactNode } from "react";
import { getFieldPath, type FieldScope } from "./logic";

export interface EditTools {
  /** Draws words that can be typed over */
  renderText: (path: string, value: string) => ReactNode;
  /** Draws formatted words that can be typed over */
  renderHtml: (path: string, html: string) => ReactNode;
}

/** What is selected in Edit mode, so menus can open to show it */
export const SelectedPathContext = createContext<string | null>(null);

/** Only set inside Edit mode. Visitors never load the editor. */
export const EditContext = createContext<EditTools | null>(null);

export const ScopeContext = createContext<FieldScope>({ path: "" });

/**
 * Finds out if the page is being edited, and where a field is saved
 * @param field - Field name, or a full path starting with "/"
 * @returns Edit tools and path. Tools are null for visitors, or when the field
 * can't be changed here.
 */
export const useEditable = (
  field: string,
): { tools: EditTools | null; path: string } => {
  const tools = useContext(EditContext);
  const path = getFieldPath(useContext(ScopeContext), field);
  return { tools: path === null ? null : tools, path: path ?? "" };
};
