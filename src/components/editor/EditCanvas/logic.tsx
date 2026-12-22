const PATH = "data-edit-path";
const MARKED = `[${PATH}]`;

const getPath = (element: Element) => element.getAttribute(PATH) ?? "";

const isInside = (path: string, parent: string) =>
  path === parent || path.startsWith(`${parent}.`);

const getSharedPath = (paths: string[]): string => {
  const [first, ...rest] = paths.map((path) => path.split("."));
  const end = first.findIndex((part, index) =>
    rest.some((parts) => parts[index] !== part),
  );
  return (end < 0 ? first : first.slice(0, end)).join(".");
};

/**
 * Finds what was clicked. Clicking the empty part of a card finds the card,
 * because every field around that spot belongs to it.
 * @param target - Element that was clicked
 * @param root - Element holding the whole page
 * @returns Path, or null if nothing editable is there
 */
export const findClickedPath = (
  target: Element,
  root: Element,
): string | null => {
  let element: Element | null = target;

  while (element && element !== root) {
    if (element.matches(MARKED)) return getPath(element);

    const paths = [...element.querySelectorAll(MARKED)].map(getPath);
    const path =
      paths.length === 1
        ? paths[0].split(".").slice(0, -1).join(".")
        : paths.length > 1
          ? getSharedPath(paths)
          : "";
    // One part, like "events", names a whole list. The block around it is a
    // better answer, so keep going.
    if (path.includes(".")) return path;
    element = element.parentElement;
  }

  return null;
};

/**
 * Finds the element that draws a block or item
 * @param root - Element holding the whole page
 * @param path - Path of the block or item
 * @returns Biggest element with nothing else in it, or null
 */
export const findElement = (root: Element, path: string): Element | null => {
  const marked = [...root.querySelectorAll(MARKED)];
  let element = marked.find((item) => isInside(getPath(item), path)) ?? null;

  while (element?.parentElement && element.parentElement !== root) {
    const parent: Element = element.parentElement;
    const isShared =
      (parent.matches(MARKED) && !isInside(getPath(parent), path)) ||
      [...parent.querySelectorAll(MARKED)].some(
        (item) => !isInside(getPath(item), path),
      );
    if (isShared) break;
    element = parent;
  }

  return element;
};

/**
 * Measures an element, including wrappers that have no box of their own
 * @param element - Element to measure
 * @returns Its place on the screen
 */
export const measure = (element: Element): DOMRect => {
  if (getComputedStyle(element).display !== "contents") {
    return element.getBoundingClientRect();
  }
  // A range misses boxes that are two wrappers deep, so look inside
  const inside = [...element.childNodes].filter(
    (node) => node.nodeName !== "STYLE",
  );
  if (inside.length === 1 && inside[0] instanceof Element) {
    return measure(inside[0]);
  }
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
};
