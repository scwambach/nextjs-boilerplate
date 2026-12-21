import type { Field } from "@/content/schema";
import type { Data } from "@/content/types";

/**
 * Checks if a field should show, since some depend on another choice
 * @param field - Field
 * @param data - Object the field belongs to
 * @returns True if it should show
 */
export const isShown = ({ when }: Field, data: Data): boolean =>
  !when || (data[when.field] ?? "") === when.is;

/**
 * Reads a number box. An empty box means no number.
 * @param text - What was typed
 * @returns Number, if there is one
 */
export const readNumber = (text: string): number | undefined => {
  const number = Number(text);
  return text.trim() === "" || !Number.isFinite(number) ? undefined : number;
};
