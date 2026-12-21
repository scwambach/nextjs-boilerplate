const PAGE_EVENT = "cards:page";

/**
 * Reads the current page number from the page address
 * @param search - Query string, e.g. "?page=2"
 * @param param - Query name
 * @param pageCount - Number of pages
 * @returns Page number between 1 and pageCount
 */
export const getPage = (
  search: string,
  param: string,
  pageCount: number,
): number => {
  const page = Number(new URLSearchParams(search).get(param));
  if (!Number.isInteger(page) || page < 1) return 1;
  return Math.min(page, pageCount);
};

/**
 * Gets the items on one page
 * @param items - All items
 * @param page - Page number, starting at 1
 * @param itemsPerPage - Items on each page
 * @returns Items to show
 */
export const getPageItems = <T,>(
  items: T[],
  page: number,
  itemsPerPage: number,
): T[] => items.slice((page - 1) * itemsPerPage, page * itemsPerPage);

/**
 * Saves the page number in the address so it can be shared and bookmarked
 * @param param - Query name
 * @param page - Page number
 */
export const goToPage = (param: string, page: number) => {
  const url = new URL(window.location.href);
  url.searchParams.set(param, String(page));
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(PAGE_EVENT));
};

/**
 * Listens for page changes, including the browser's back button
 * @param onChange - Called when the page may have changed
 * @returns Function that stops listening
 */
export const subscribeToPage = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener(PAGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(PAGE_EVENT, onChange);
  };
};
