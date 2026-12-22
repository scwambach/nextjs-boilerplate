import { getLabel } from "@/components/editor/logic";
import { COLLECTIONS } from "@/content/schema";
import type { CollectionName, Data, SiteContent } from "@/content/types";
import { formatDate } from "@/utils/common";

/** One row in a list of content */
export interface EntryRow {
  id: string;
  title: string;
  /** Small words under the title */
  detail: string;
  /** Picture address, if it has one */
  picture?: string;
  isHidden: boolean;
}

const getDetail = (collection: CollectionName, entry: Data): string => {
  if (collection === "pages") return `/${entry.slug}`;
  if (entry.date) return formatDate(String(entry.date));
  return String((collection === "people" && entry.title) || "");
};

/**
 * Lists a content type's entries that match a search
 * @param content - Site content
 * @param collection - Which list
 * @param search - Words to look for. Empty shows everything.
 * @returns Rows, in the order they are saved
 */
export const getRows = (
  content: SiteContent,
  collection: CollectionName,
  search = "",
): EntryRow[] => {
  const words = search.trim().toLowerCase();
  return (content[collection] as unknown as (Data & { id: string })[])
    .map((entry) => {
      const image = (entry.image ?? entry.poster) as Data | undefined;
      return {
        id: entry.id,
        title: getLabel(entry, COLLECTIONS[collection].itemLabel),
        detail: getDetail(collection, entry),
        picture: image?.src as string | undefined,
        isHidden:
          (collection === "pages" || collection === "posts") &&
          !entry.published,
      };
    })
    .filter(({ title, detail }) =>
      `${title} ${detail}`.toLowerCase().includes(words),
    );
};
