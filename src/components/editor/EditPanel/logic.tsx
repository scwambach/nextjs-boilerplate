/**
 * Finds the panel field for a path that was clicked on the page
 * @param panel - Panel element
 * @param path - Path such as "events.0.location.name"
 * @returns The closest field, or null if the path isn't one field
 */
export const findFieldElement = (
  panel: Element,
  path: string,
): Element | null => {
  const fields = [...panel.querySelectorAll<HTMLElement>("[data-field-path]")];
  const matches = fields.filter(({ dataset }) => {
    const fieldPath = dataset.fieldPath ?? "";
    return path === fieldPath || path.startsWith(`${fieldPath}.`);
  });
  // Fields inside other fields come later, so the last match is the closest
  return matches.at(-1) ?? null;
};
