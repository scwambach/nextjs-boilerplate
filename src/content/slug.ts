/** Addresses the site already uses for something else */
const TAKEN = ["edit", "api", "images"];

/**
 * Turns words into a page address
 * @param text - Words such as "Our Café: News!"
 * @returns Address such as "our-cafe-news"
 */
export const slugify = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

/**
 * Finds a page address nothing else is using
 * @param text - Words to make it from
 * @param used - Addresses already in use
 * @returns Address such as "new-page" or "new-page-2"
 */
export const getFreeSlug = (text: string, used: string[]): string => {
  const base = slugify(text) || "page";
  const taken = new Set([...used, ...TAKEN]);
  if (!taken.has(base)) return base;

  let number = 2;
  while (taken.has(`${base}-${number}`)) number++;
  return `${base}-${number}`;
};

/**
 * Makes a short random id
 * @returns Id such as "k3f9x2ab7q"
 */
export const makeId = (): string =>
  Array.from({ length: 10 }, () =>
    Math.floor(Math.random() * 36).toString(36),
  ).join("");
