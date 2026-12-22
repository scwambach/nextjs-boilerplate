import type { KeyboardEvent } from "react";

/**
 * Pressing Space inside a button clicks it instead of typing, so type the
 * space ourselves
 * @param e - Key press
 */
export const insertSpaceInButton = (e: KeyboardEvent<HTMLElement>) => {
  if (e.key !== " " || !e.currentTarget.closest("button")) return;
  e.preventDefault();
  document.execCommand("insertText", false, " ");
};
