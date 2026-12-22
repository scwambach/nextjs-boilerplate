import type { ImageData } from "@/utils/types";
import { cleanHtml, cleanUrl, isSitePicture } from "./html";
import { ICON_NAMES } from "./icons";
import {
  BLOCKS,
  COLLECTION_NAMES,
  COLLECTIONS,
  SITE_SECTION_NAMES,
  SITE_SECTIONS,
  isBlockType,
  type Field,
  type ListField,
} from "./schema";
import { getFreeSlug, slugify } from "./slug";
import type { Data, SiteContent } from "./types";

const MAX_TEXT = 5_000;
const MAX_HTML = 100_000;

/** Longest SCSS a block can have */
export const MAX_CSS = 20_000;
const MAX_ITEMS = 500;

const isData = (value: unknown): value is Data =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const cleanText = (value: unknown): string | undefined =>
  typeof value === "string" && value !== ""
    ? value.slice(0, MAX_TEXT)
    : undefined;

const cleanNumber = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

/** Keeps a set of numbers from 0 to 1, or nothing if any is wrong */
const cleanShares = <K extends string>(
  value: unknown,
  keys: K[],
): Record<K, number> | undefined => {
  if (!isData(value)) return undefined;
  const isShare = (share: unknown) =>
    typeof share === "number" && share >= 0 && share <= 1;
  if (!keys.every((key) => isShare(value[key]))) return undefined;
  return Object.fromEntries(keys.map((key) => [key, value[key]])) as Record<
    K,
    number
  >;
};

const cleanImage = (value: unknown): ImageData | undefined => {
  if (!isData(value) || !isSitePicture(value.src)) return undefined;

  const width = cleanNumber(value.width);
  const height = cleanNumber(value.height);
  const crop = cleanShares(value.crop, ["top", "right", "bottom", "left"]);
  const isCropped =
    crop &&
    isSitePicture(value.original) &&
    crop.left + crop.right < 1 &&
    crop.top + crop.bottom < 1;
  const hotspot = cleanShares(value.hotspot, ["x", "y", "width", "height"]);
  return {
    src: value.src,
    alt: cleanText(value.alt) ?? "",
    ...(width && height && { width, height }),
    ...(isCropped && { original: value.original as string, crop }),
    ...(hotspot && { hotspot }),
  };
};

const cleanId = (value: unknown): string | undefined =>
  typeof value === "string" && /^[\w-]{1,80}$/.test(value) ? value : undefined;

const cleanList = (field: ListField, value: unknown): unknown[] => {
  if (!Array.isArray(value)) return [];
  const items = value.slice(0, MAX_ITEMS);

  switch (field.item) {
    case "text":
      return items.map((item) => cleanText(item) ?? "");
    case "rich":
      return items.map((item) =>
        typeof item === "string" ? cleanHtml(item.slice(0, MAX_HTML)) : "",
      );
    case "image":
      return items.map(cleanImage).filter(Boolean);
    default: {
      const { item: fields } = field;
      return items.filter(isData).map((item) => cleanFields(fields, item));
    }
  }
};

const cleanBlocks = (value: unknown): unknown[] =>
  (Array.isArray(value) ? value.slice(0, MAX_ITEMS) : []).flatMap((item) => {
    if (!isData(item) || !isBlockType(item.type)) return [];
    return {
      id: cleanId(item.id) ?? "block",
      type: item.type,
      props: cleanFields(
        BLOCKS[item.type].fields,
        isData(item.props) ? item.props : {},
      ),
    };
  });

const cleanValue = (field: Field, value: unknown): unknown => {
  switch (field.type) {
    case "text":
    case "textarea":
      return cleanText(value);
    case "css":
      // Saved even when half typed. The page checks it before using it.
      return typeof value === "string" && value.trim() !== ""
        ? value.slice(0, MAX_CSS)
        : undefined;
    case "rich":
      return typeof value === "string" && value !== ""
        ? cleanHtml(value.slice(0, MAX_HTML))
        : undefined;
    case "url":
      return cleanUrl(value) || undefined;
    case "slug":
      return typeof value === "string"
        ? slugify(value) || undefined
        : undefined;
    case "image":
      return cleanImage(value);
    case "number":
      return cleanNumber(value);
    case "checkbox":
      return value === true ? true : undefined;
    case "date":
      return /^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? value : undefined;
    case "time":
      return /^\d{2}:\d{2}$/.test(String(value)) ? value : undefined;
    case "icon":
      return ICON_NAMES.find((name) => name === value);
    case "select":
      return field.options.find((option) => option.value === value)?.value;
    case "entries":
      return Array.isArray(value)
        ? value.map(cleanId).filter(Boolean).slice(0, MAX_ITEMS)
        : undefined;
    case "blocks":
      return cleanBlocks(value);
    case "object":
      return isData(value) ? cleanFields(field.fields, value) : undefined;
    case "list":
      return value === undefined ? undefined : cleanList(field, value);
  }
};

/**
 * Keeps only the known fields of an object, each checked against its type
 * @param fields - Fields the object may have
 * @param data - Object from the editor
 * @returns Safe copy
 */
export const cleanFields = (fields: Field[], data: Data): Data => {
  const result: Data = {};
  for (const field of fields) {
    const value = cleanValue(field, data[field.name]);
    if (value !== undefined) result[field.name] = value;
  }
  return result;
};

/**
 * Checks everything the editor sends before it is saved
 * @param input - Content from the editor
 * @returns Safe content, or null if it is not site content at all
 */
export const cleanContent = (input: unknown): SiteContent | null => {
  if (!isData(input) || !isData(input.site)) return null;
  const { site } = input;
  const result: Data = {
    site: Object.fromEntries(
      SITE_SECTION_NAMES.map((name) => {
        const section = site[name];
        const { fields } = SITE_SECTIONS[name];
        return [name, cleanFields(fields, isData(section) ? section : {})];
      }),
    ),
  };

  for (const name of COLLECTION_NAMES) {
    const entries = input[name];
    if (!Array.isArray(entries)) return null;

    const slugs: string[] = [];
    result[name] = entries
      .slice(0, MAX_ITEMS)
      .filter(isData)
      .map((entry, index) => {
        const { fields } = COLLECTIONS[name];
        const clean = cleanFields(fields, entry);
        clean.id = cleanId(entry.id) ?? `${name}-${index}`;

        if (fields.some((field) => field.name === "slug")) {
          // Two pages can never share an address
          clean.slug = getFreeSlug(
            String(clean.slug ?? clean.title ?? ""),
            slugs,
          );
          slugs.push(String(clean.slug));
        }

        return clean;
      });
  }

  return result as unknown as SiteContent;
};
