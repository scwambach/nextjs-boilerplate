import type { ComponentType } from "react";
import * as Blocks from "@/components/blocks";
import BlockWrapper from "@/components/utility/BlockWrapper";
import CustomCss from "@/components/utility/CustomCss";
import {
  EditableMark,
  EditableScope,
  EditableText,
} from "@/components/utility/Editable";
import { joinPath } from "@/content/path";
import { BLOCKS, COLLECTIONS, type BlockType } from "@/content/schema";
import type {
  BlockData,
  Data,
  EventEntry,
  PersonEntry,
  SiteContent,
} from "@/content/types";
import type { MapProps } from "@/components/blocks/Map";
import type { AlertProps } from "@/components/blocks/Alert";
import type { QuoteProps } from "@/components/blocks/Quote";
import { getPicturePosition } from "@/utils/picture";
import type { ImageData } from "@/utils/types";
import { getIconSize, getPostCards, getProps, pickEntries } from "./logic";

export interface PageBuilderProps {
  blocks: BlockData[];
  /** Where the blocks are saved, e.g. "pages.0.blocks" */
  path: string;
  /** Lists that blocks can show, like the blog posts */
  content: SiteContent;
  /** Makes the first banner the page's main heading */
  hasMainHeading?: boolean;
}

/** Gets items from a site-wide list, when the block shows one */
const getListItems = (
  type: BlockType,
  source: unknown,
  content: SiteContent,
  picked?: string[],
): unknown[] | null => {
  if (type === "Cards" && source === "posts") return getPostCards(content);

  if (
    (type === "Events" && source === "events") ||
    (type === "People" && source === "people")
  ) {
    return pickEntries<EventEntry | PersonEntry>(content[source], picked).map(
      ({ entry, index }) => ({
        ...getProps(COLLECTIONS[source].fields, entry, `${source}.${index}`),
        editPath: `/${source}.${index}`,
      }),
    );
  }

  return null;
};

function Block({
  block: { type, props: data },
  path,
  content,
  isMainHeading,
}: {
  block: BlockData;
  path: string;
  content: SiteContent;
  isMainHeading: boolean;
}) {
  const { source, people, columns, ...props } = getProps(
    BLOCKS[type].fields,
    data,
    path,
    getIconSize(type),
  );
  delete props.css;
  if (columns !== undefined) props.columns = columns;
  if (isMainHeading) props.headingLevel = 1;

  const items = getListItems(
    type,
    source,
    content,
    people as string[] | undefined,
  );
  if (items) props.items = items;

  switch (type) {
    case "Alert":
      return (
        <BlockWrapper id={props.id as string}>
          <Blocks.Alert {...(props as Omit<AlertProps, "children">)}>
            <EditableText field="message">
              {props.message as string}
            </EditableText>
          </Blocks.Alert>
        </BlockWrapper>
      );
    case "Map": {
      const { label, lat, lng, ...wrapper } = props as unknown as MapProps;
      return (
        <BlockWrapper {...wrapper}>
          {lat !== undefined && lng !== undefined && (
            <Blocks.Map label={label} lat={lat} lng={lng} />
          )}
        </BlockWrapper>
      );
    }
    case "Quote": {
      const person = props.person as
        (QuoteProps["person"] & { photo?: ImageData }) | undefined;
      return (
        <Blocks.Quote
          {...(props as unknown as QuoteProps)}
          person={
            person && {
              ...person,
              src: person.photo?.src as string | undefined,
              position: person.photo && getPicturePosition(person.photo),
            }
          }
        />
      );
    }
    case "LogoBanner":
      if (!props.logo || !props.backgroundImage) return null;
  }

  // The schema gives every block the props it expects
  const BlockComponent = Blocks[type] as unknown as ComponentType<Data>;
  return <BlockComponent {...props} />;
}

/** Draws a page from its saved blocks */
export default function PageBuilder({
  blocks,
  path,
  content,
  hasMainHeading = false,
}: PageBuilderProps) {
  return (
    <>
      {blocks.map((block, index) => {
        const propsPath = joinPath(path, index, "props");
        return (
          <EditableScope key={block.id} field={`/${propsPath}`}>
            <EditableMark field={`/${joinPath(path, index)}`} isBlock>
              <CustomCss id={block.id} data={block.props}>
                <Block
                  block={block}
                  path={propsPath}
                  content={content}
                  isMainHeading={
                    hasMainHeading && index === 0 && block.type === "Banner"
                  }
                />
              </CustomCss>
            </EditableMark>
          </EditableScope>
        );
      })}
    </>
  );
}
