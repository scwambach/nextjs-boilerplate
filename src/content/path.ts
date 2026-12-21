/**
 * Content is one big object, and a path names one spot in it. For example,
 * "pages.0.blocks.2.props.heading" is a heading on the first page.
 */

type Node = Record<string, unknown> | unknown[];

const isNode = (value: unknown): value is Node =>
  typeof value === "object" && value !== null;

const readKey = (node: unknown, key: string): unknown =>
  isNode(node) && Object.hasOwn(node, key)
    ? (node as Record<string, unknown>)[key]
    : undefined;

/**
 * Joins path parts, skipping empty ones
 * @param parts - Path parts
 * @returns Joined path
 */
export const joinPath = (...parts: (string | number)[]): string =>
  parts.filter((part) => part !== "").join(".");

/**
 * Splits a list item's path into its list and its place in it
 * @param path - Path such as "events.2"
 * @returns List path and index
 */
export const splitPath = (path: string): { list: string; index: number } => {
  const cut = path.lastIndexOf(".");
  return { list: path.slice(0, cut), index: Number(path.slice(cut + 1)) };
};

/**
 * Reads the value at a path
 * @param root - Object to read
 * @param path - Where to look
 * @returns The value, or undefined if there is nothing there
 */
export const getAt = (root: unknown, path: string): unknown =>
  path === "" ? root : path.split(".").reduce(readKey, root);

/**
 * Copies an object with one value changed. Only the parts along the path are
 * copied, so React can tell what stayed the same.
 * @param root - Object to change
 * @param path - Where to put the value
 * @param value - New value. Undefined removes it.
 * @returns Changed copy
 */
export const setAt = <T>(root: T, path: string, value: unknown): T => {
  if (path === "") return value as T;

  const [key, ...rest] = path.split(".");
  const copy = Array.isArray(root)
    ? [...root]
    : { ...(root as Record<string, unknown>) };
  const next =
    rest.length > 0
      ? setAt(readKey(root, key) ?? {}, rest.join("."), value)
      : value;

  if (next === undefined && !Array.isArray(copy)) delete copy[key];
  else (copy as Record<string, unknown>)[key] = next;

  return copy as T;
};

const readList = (root: unknown, path: string): unknown[] => {
  const list = getAt(root, path);
  return Array.isArray(list) ? list : [];
};

/**
 * Adds an item to a list
 * @param root - Object to change
 * @param path - The list
 * @param index - Where the item goes
 * @param item - New item
 * @returns Changed copy
 */
export const insertAt = <T>(
  root: T,
  path: string,
  index: number,
  item: unknown,
): T => {
  const list = readList(root, path);
  return setAt(root, path, [
    ...list.slice(0, index),
    item,
    ...list.slice(index),
  ]);
};

/**
 * Takes an item out of a list
 * @param root - Object to change
 * @param path - The list
 * @param index - Which item
 * @returns Changed copy
 */
export const removeAt = <T>(root: T, path: string, index: number): T =>
  setAt(
    root,
    path,
    readList(root, path).filter((_, i) => i !== index),
  );

/**
 * Moves an item one place. Nothing happens at the ends of the list.
 * @param root - Object to change
 * @param path - The list
 * @param index - Which item
 * @param step - -1 for earlier, 1 for later
 * @returns Changed copy
 */
export const moveAt = <T>(
  root: T,
  path: string,
  index: number,
  step: -1 | 1,
): T => {
  const list = [...readList(root, path)];
  const to = index + step;
  if (to < 0 || to >= list.length) return root;
  [list[index], list[to]] = [list[to], list[index]];
  return setAt(root, path, list);
};
