import Event, { type EventProps } from "@/components/modules/Event";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableScope } from "@/components/utility/Editable";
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
        {items.map((item, index) => (
          <li key={index}>
            <EditableScope field={item.editPath ?? `items.${index}`}>
              <Event
                headingLevel={
                  block.heading
                    ? getChildHeadingLevel(headingLevel)
                    : headingLevel
                }
                {...item}
              />
            </EditableScope>
          </li>
        ))}
      </ul>
    </BlockWrapper>
  );
}
