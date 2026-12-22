import { findElement } from "@/components/editor/EditCanvas/logic";

/** Names that only help Edit mode, or that do nothing useful to change */
const SKIPPED = /^(editable-|inline-|custom-css)/;

/**
 * Lists the class names inside the block that a CSS field belongs to
 * @param root - Element holding the page being edited
 * @param path - Path of the field, such as "pages.0.blocks.2.props.css"
 * @returns Class names, in the order they show on the page
 */
export const getPartNames = (root: Element, path: string): string[] => {
  const block = findElement(root, path.replace(/(\.props)?\.css$/, ""));
  if (!block) return [];
  const names = [block, ...block.querySelectorAll("*")].flatMap((element) => [
    ...element.classList,
  ]);
  return [...new Set(names)].filter((name) => !SKIPPED.test(name));
};

/**
 * Adds an empty rule to the end
 * @param css - CSS so far
 * @param name - Class name
 * @returns New CSS, and where to put the cursor to fill in the rule
 */
export const addRule = (
  css: string,
  name: string,
): { css: string; cursor: number } => {
  const start = `${css.trimEnd()}${css.trim() && "\n\n"}.${name} {\n  `;
  return { css: `${start}\n}\n`, cursor: start.length };
};
