import { getPlainText } from "@/content/html";
import { getAt, joinPath, setAt } from "@/content/path";
import {
  BLOCKS,
  COLLECTIONS,
  SITE_SECTIONS,
  type BlockType,
  type Field,
  type SimpleField,
} from "@/content/schema";
import { getFreeSlug, makeId, slugify } from "@/content/slug";
import type {
  BlockData,
  CollectionName,
  Data,
  PageEntry,
  SiteContent,
  SiteSectionName,
} from "@/content/types";

/** Which page, post, author, event, person or part of the site is open */
export type OpenEntry =
  | { collection: CollectionName; id: string }
  | { collection: "site"; id: SiteSectionName };

/** One level of what is selected, such as the page, a block, or a card */
export interface Crumb {
  /** Path of the page, block or item */
  path: string;
  label: string;
  /** Path its fields are saved under */
  dataPath: string;
  /** Fields to show in the panel */
  fields: Field[];
  /** Set for a list of single things, like a gallery's pictures */
  single?: SimpleField;
}

const LABEL_FIELDS = [
  // Before "title", which is a person's job
  "name",
  "title",
  "heading",
  "label",
  "quote",
  "days",
  "message",
  "alt",
];

/**
 * Names a thing by its own words, so it is easy to find in a list
 * @param data - Block, item or entry
 * @param fallback - Name to use when it has no words
 * @returns Name
 */
export const getLabel = (data: unknown, fallback: string): string => {
  const text =
    typeof data === "string"
      ? data
      : LABEL_FIELDS.map((name) => (data as Data | undefined)?.[name]).find(
          (value) => typeof value === "string" && value !== "",
        );
  return getPlainText(String(text ?? "")).slice(0, 60) || fallback;
};

/**
 * Finds where something is saved
 * @param content - Site content
 * @param entry - What is open
 * @returns Path such as "posts.0" or "site.header", or null if it is gone
 */
export const getEntryPath = (
  content: SiteContent,
  { collection, id }: OpenEntry,
): string | null => {
  if (collection === "site") return joinPath("site", id);
  const index = content[collection].findIndex((entry) => entry.id === id);
  return index < 0 ? null : joinPath(collection, index);
};

const getEntrySchema = (
  collection: string,
  key: string,
): { label: string; fields: Field[] } | null => {
  if (collection === "site") {
    return Object.hasOwn(SITE_SECTIONS, key)
      ? SITE_SECTIONS[key as SiteSectionName]
      : null;
  }
  if (!Object.hasOwn(COLLECTIONS, collection)) return null;
  const { itemLabel, fields } = COLLECTIONS[collection as CollectionName];
  return { label: itemLabel, fields };
};

/**
 * Lists what is selected, from the whole page down to the smallest part
 * @param content - Site content
 * @param path - Path that was clicked
 * @returns Levels, biggest first. Empty if the path no longer exists.
 */
export const getCrumbs = (content: SiteContent, path: string): Crumb[] => {
  const [collection, entryIndex, ...rest] = path.split(".");
  const schema = getEntrySchema(collection, entryIndex ?? "");
  const entryPath = joinPath(collection, entryIndex ?? "");
  const entry = getAt(content, entryPath);
  if (!schema || entryIndex === undefined || !entry) return [];

  const crumbs: Crumb[] = [
    {
      path: entryPath,
      dataPath: entryPath,
      label: schema.label,
      fields: schema.fields,
    },
  ];
  let fields: Field[] = schema.fields;
  let current = entryPath;

  while (rest.length > 0) {
    const name = rest.shift() as string;
    const field = fields.find((item) => item.name === name);
    current = joinPath(current, name);

    if (field?.type === "object") {
      ({ fields } = field);
      continue;
    }
    if (field?.type !== "list" && field?.type !== "blocks") break;

    const index = rest.shift();
    if (index === undefined) break;
    current = joinPath(current, index);
    const value = getAt(content, current);
    if (value === undefined) break;

    if (field.type !== "list") {
      const { type } = value as BlockData;
      ({ fields } = BLOCKS[type]);
      const dataPath = joinPath(current, "props");
      crumbs.push({
        path: current,
        dataPath,
        label: BLOCKS[type].label,
        fields,
      });
      if (rest[0] === "props") rest.shift();
      current = dataPath;
    } else if (Array.isArray(field.item)) {
      fields = field.item;
      crumbs.push({
        path: current,
        dataPath: current,
        label: `${field.itemLabel} ${Number(index) + 1}`,
        fields,
      });
    } else {
      // Single words are typed right in the list, so they need no level
      if (field.item !== "text") {
        crumbs.push({
          path: current,
          dataPath: current,
          label: `${field.itemLabel} ${Number(index) + 1}`,
          fields: [],
          single: { type: field.item, name: index, label: field.itemLabel },
        });
      }
      break;
    }
  }

  return crumbs;
};

const isAutomaticSlug = (slug: string, title: string): boolean => {
  const base = slugify(title);
  return (
    slug.replace(/-\d+$/, "") === base.replace(/-\d+$/, "") || slug === "page"
  );
};

/**
 * Changes one value. A page's address follows its title until the page is
 * shown on the site.
 * @param content - Site content
 * @param path - What to change
 * @param value - New value
 * @returns Changed copy
 */
export const changeValue = (
  content: SiteContent,
  path: string,
  value: unknown,
): SiteContent => {
  const changed = setAt(content, path, value);
  const match = /^(pages|posts)\.(\d+)\.title$/.exec(path);
  if (!match) return changed;

  const collection = match[1] as "pages" | "posts";
  const index = Number(match[2]);
  const { title, slug, published } = content[collection][index];
  if (published || !isAutomaticSlug(slug, title)) return changed;

  const used = getOtherSlugs(content, collection, index);
  return setAt(
    changed,
    `${collection}.${index}.slug`,
    getFreeSlug(String(value ?? ""), used),
  );
};

/**
 * Lists the addresses other pages use
 * @param content - Site content
 * @param collection - Pages or posts
 * @param index - The page to leave out
 * @returns Addresses
 */
export const getOtherSlugs = (
  content: SiteContent,
  collection: "pages" | "posts",
  index: number,
): string[] =>
  (content[collection] as PageEntry[])
    .filter((_, i) => i !== index)
    .map((entry) => entry.slug);

/**
 * Makes a new block
 * @param type - Block name
 * @returns Block with starting content
 */
export const createBlock = (type: BlockType): BlockData => ({
  id: makeId(),
  type,
  props: structuredClone(BLOCKS[type].starter) as Data,
});

/**
 * Copies something in a list. Blocks and entries get their own id.
 * @param item - Thing to copy
 * @returns Copy
 */
export const copyItem = (item: unknown): unknown => {
  const copy = structuredClone(item);
  if (typeof copy !== "object" || copy === null) return copy;
  const data = copy as Data;
  if ("id" in data && "type" in data) data.id = makeId();
  return data;
};

/**
 * Makes a new page, post, author, event or person
 * @param content - Site content
 * @param collection - Which list it is for
 * @param today - Today's date, for posts
 * @returns New entry
 */
export const createEntry = (
  content: SiteContent,
  collection: CollectionName,
  today: string,
): Data => {
  const starter = structuredClone(COLLECTIONS[collection].starter) as Data;
  const entry: Data = { ...starter, id: makeId() };
  if (collection === "posts") entry.date = today;

  if (collection === "pages" || collection === "posts") {
    entry.slug = getFreeSlug(
      String(entry.title),
      content[collection].map((item) => item.slug),
    );
    entry.blocks = (entry.blocks as BlockData[]).map((block) => ({
      ...block,
      id: makeId(),
    }));
  }

  return entry;
};

/**
 * Copies a whole page, post, author, event or person. Copied pages start hidden.
 * @param content - Site content
 * @param collection - Which list it is in
 * @param index - Which one
 * @returns Copy
 */
export const copyEntry = (
  content: SiteContent,
  collection: CollectionName,
  index: number,
): Data => {
  const entry = structuredClone(content[collection][index]) as unknown as Data;
  const titleField = "name" in entry ? "name" : "title";
  entry.id = makeId();
  entry[titleField] = `${entry[titleField]} (copy)`;

  if (collection === "pages" || collection === "posts") {
    delete entry.published;
    entry.slug = getFreeSlug(
      String(entry.title),
      content[collection].map((item) => item.slug),
    );
    entry.blocks = (entry.blocks as BlockData[]).map(copyItem);
  }

  return entry;
};

/**
 * Finds the page to open from a link to Edit mode
 * @param content - Site content
 * @param params - "open", such as "posts.abc", or "page", such as "/blog/news"
 * @returns What to open, or null for the list of everything
 */
export const findEntry = (
  content: SiteContent,
  { open, page }: { open?: string; page?: string },
): OpenEntry | null => {
  const [collection, id] = (open ?? "").split(".");
  if (collection === "site" && Object.hasOwn(SITE_SECTIONS, id ?? "")) {
    return { collection, id: id as SiteSectionName };
  }
  if (Object.hasOwn(COLLECTIONS, collection)) {
    const name = collection as CollectionName;
    if (content[name].some((entry) => entry.id === id)) {
      return { collection: name, id };
    }
  }

  const post = /^\/blog\/([^/]+)$/.exec(page ?? "");
  const name = post ? "posts" : "pages";
  const slug = post ? post[1] : (page ?? "").slice(1);
  const entry = content[name].find((item) => item.slug === slug);
  return entry ? { collection: name, id: entry.id } : null;
};

/** Fill in a form, or click on the page itself */
export type EditorView = "form" | "page";

/**
 * Makes the address that opens the same spot in Edit mode again
 * @param entry - What is open
 * @param collection - Which list is showing
 * @param view - Form or page
 * @returns Address
 */
export const getEditorUrl = (
  entry: OpenEntry | null,
  collection: CollectionName,
  view: EditorView,
): string =>
  entry
    ? `/edit?open=${entry.collection}.${entry.id}&view=${view}`
    : `/edit?list=${collection}`;

/**
 * Finds the list to show from a link to Edit mode
 * @param list - Name from the link
 * @param entry - What is open, which decides the list when there is one
 * @returns List to show. Pages if the link doesn't say.
 */
export const findCollection = (
  list: string | undefined,
  entry: OpenEntry | null,
): CollectionName => {
  if (entry && entry.collection !== "site") return entry.collection;
  return list && Object.hasOwn(COLLECTIONS, list)
    ? (list as CollectionName)
    : "pages";
};

/**
 * Gets a page's address on the site
 * @param content - Site content
 * @param entry - What is open
 * @returns Address, or null if visitors can't open it
 */
export const getPublicPath = (
  content: SiteContent,
  { collection, id }: OpenEntry,
): string | null => {
  if (collection !== "pages" && collection !== "posts") return null;
  const entry = (content[collection] as PageEntry[]).find(
    (item) => item.id === id,
  );
  if (!entry?.published) return null;
  return collection === "posts" ? `/blog/${entry.slug}` : `/${entry.slug}`;
};
