import { joinPath } from "@/content/path";
import type { BlockType, Field } from "@/content/schema";
import type { Data, SiteContent } from "@/content/types";
import type { IconName } from "@/content/icons";
import { EditableHtml } from "@/components/utility/Editable";
import Icon from "@/components/utility/Icon";
import type { ImageData } from "@/utils/types";

/** Icon sizes that match the parts they are drawn in */
const ICON_SIZES: Partial<Record<BlockType, number>> = { Cards: 48, Stats: 32 };

const isEmpty = (value: unknown) => value === undefined || value === "";

/**
 * Turns saved fields into component props. HTML and icon names become
 * elements, and half-finished objects are left off the page.
 * @param fields - Fields the data has
 * @param data - Saved data
 * @param path - Where the data is saved
 * @param iconSize - Size for icons
 * @returns Props
 */
export const getProps = (
  fields: Field[],
  data: Data,
  path: string,
  iconSize = 24,
): Data => {
  const props: Data = {};

  for (const field of fields) {
    const value = data[field.name];
    const fieldPath = joinPath(path, field.name);

    if (field.type === "list") {
      props[field.name] = (Array.isArray(value) ? value : []).map(
        (item, index) => {
          const itemPath = joinPath(fieldPath, index);
          if (field.item === "rich") {
            return (
              <EditableHtml key={index} field={`/${itemPath}`} html={item} />
            );
          }
          return Array.isArray(field.item)
            ? getProps(field.item, item, itemPath, iconSize)
            : item;
        },
      );
    } else if (isEmpty(value)) {
      continue;
    } else if (field.type === "object") {
      const isFinished = field.fields.every(
        ({ name, required }) => !required || !isEmpty((value as Data)[name]),
      );
      if (isFinished) {
        props[field.name] = getProps(
          field.fields,
          value as Data,
          fieldPath,
          iconSize,
        );
      }
    } else if (field.type === "rich") {
      props[field.name] = (
        <EditableHtml field={`/${fieldPath}`} html={value as string} />
      );
    } else if (field.type === "icon") {
      props[field.name] = <Icon name={value as IconName} size={iconSize} />;
    } else {
      props[field.name] = value;
    }
  }

  return props;
};

/**
 * Gets the icon size a block uses
 * @param type - Block name
 * @returns Size in pixels
 */
export const getIconSize = (type: BlockType): number => ICON_SIZES[type] ?? 24;

/**
 * Turns people's ids into names and photos
 * @param ids - Ids from the people list
 * @param people - The people list
 * @returns Authors to show. People who were deleted are skipped.
 */
export const getAuthors = (
  ids: string[] = [],
  people: SiteContent["people"],
): { name: string; src?: string }[] =>
  ids.flatMap((id) => {
    const person = people.find((entry) => entry.id === id);
    if (!person) return [];
    return { name: person.name, src: person.image?.src as string | undefined };
  });

/**
 * Turns the published blog posts into cards, newest first
 * @param content - Site content
 * @returns Card props
 */
export const getPostCards = ({ posts, people }: SiteContent) =>
  posts
    .map((post, index) => ({ post, index }))
    .filter(({ post }) => post.published)
    .sort((a, b) => b.post.date.localeCompare(a.post.date))
    .map(({ post, index }) => ({
      editPath: `/posts.${index}`,
      title: post.title,
      description: post.description,
      image: post.image as ImageData | undefined,
      tags: post.tags,
      date: post.date,
      authors: post.authors?.length
        ? getAuthors(post.authors, people)
        : undefined,
      href: `/blog/${post.slug}`,
    }));
