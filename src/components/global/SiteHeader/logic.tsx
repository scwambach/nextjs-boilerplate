/**
 * Checks if what is selected in Edit mode is part of something
 * @param selected - Selected path, or null for visitors
 * @param path - Path of the bigger thing
 * @param canMatch - Counts the bigger thing itself too
 * @returns True if it is
 */
export const isPathInside = (
  selected: string | null,
  path: string,
  canMatch = true,
): boolean =>
  selected !== null &&
  ((canMatch && selected === path) || selected.startsWith(`${path}.`));

/**
 * Checks if a link goes to the page you are on
 * @param href - Link address
 * @param pathname - Address of the current page
 * @returns True if it does. Links to a spot on a page don't count.
 */
export const isCurrentPage = (
  href: string | undefined,
  pathname: string | null,
): boolean => href !== undefined && href === pathname;
