import Events from "@/components/blocks/Events";
import People from "@/components/blocks/People";
import { getProps } from "@/components/global/PageBuilder/logic";
import type { EventProps } from "@/components/modules/Event";
import type { PersonProps } from "@/components/modules/Person";
import { COLLECTIONS } from "@/content/schema";
import type { SiteContent } from "@/content/types";

export interface EntryPreviewProps {
  collection: "authors" | "events" | "people";
  index: number;
  content: SiteContent;
}

/** Shows one author, event or person the way it looks on a page */
export default function EntryPreview({
  collection,
  index,
  content,
}: EntryPreviewProps) {
  const path = `${collection}.${index}`;
  const item = {
    ...getProps(
      COLLECTIONS[collection].fields,
      content[collection][index],
      path,
    ),
    editPath: `/${path}`,
  };

  return collection === "events" ? (
    <Events items={[item as unknown as EventProps]} />
  ) : (
    <People items={[item as unknown as PersonProps]} />
  );
}
