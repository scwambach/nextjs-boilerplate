import Event, { type EventProps } from "@/components/modules/Event";
import BlockWrapper from "@/components/utility/BlockWrapper";
import type { BlockProps } from "@/utils/types";
import { getChildHeadingLevel } from "@/utils/common";
import "./styles.scss";

export interface EventsProps extends BlockProps {
  items: EventProps[];
}

export default function Events({
  items,
  headingLevel = 2,
  ...block
}: EventsProps) {
  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      <ul className="events">
        {items.map((item) => (
          <li key={`${item.date}-${item.title}`}>
            <Event
              headingLevel={
                block.heading
                  ? getChildHeadingLevel(headingLevel)
                  : headingLevel
              }
              {...item}
            />
          </li>
        ))}
      </ul>
    </BlockWrapper>
  );
}
