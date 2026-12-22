/**
 * Checks or unchecks one entry. New ones go last, so they show in the order
 * they were picked.
 * @param ids - Picked ids
 * @param id - Entry to change
 * @returns New ids, or undefined when nothing is picked
 */
export const toggleId = (ids: string[], id: string): string[] | undefined => {
  const next = ids.includes(id)
    ? ids.filter((item) => item !== id)
    : [...ids, id];
  return next.length > 0 ? next : undefined;
};
