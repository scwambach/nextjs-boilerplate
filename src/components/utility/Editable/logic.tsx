import { joinPath } from "@/content/path";

export interface FieldScope {
  /** Path of the content being drawn. Null if it can't be edited here. */
  path: string | null;
  /** Fields saved under another name. Null means it can't be edited here. */
  aliases?: Record<string, string | null>;
}

/**
 * Works out where a field is saved
 * @param scope - Content being drawn
 * @param field - Field name such as "links.0", or a full path starting with "/"
 * @returns Path, or null if the field can't be edited here
 */
export const getFieldPath = (
  { path, aliases }: FieldScope,
  field: string,
): string | null => {
  if (field.startsWith("/")) return field.slice(1);
  if (path === null) return null;

  const [name, ...rest] = field.split(".");
  const alias = aliases && Object.hasOwn(aliases, name) ? aliases[name] : name;
  return alias === null ? null : joinPath(path, alias, ...rest);
};
