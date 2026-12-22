import type { ReactNode } from "react";
import ImageObject from "@/components/modules/ImageObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
import {
  EditableMark,
  EditableScope,
  EditableText,
} from "@/components/utility/Editable";
import Heading from "@/components/utility/Heading";
import type { BlockProps, ImageData } from "@/utils/types";
import { formatDate, getChildHeadingLevel } from "@/utils/common";
import "./styles.scss";

export interface TimelineItem {
  title: string;
  /** ISO date, e.g. "2026-08-19" */
  date: string;
  description?: ReactNode;
  image?: ImageData;
}

export interface TimelineProps extends BlockProps {
  items: TimelineItem[];
}

export default function Timeline({
  items,
  headingLevel = 2,
  ...block
}: TimelineProps) {
  return (
    <BlockWrapper {...block} headingLevel={headingLevel}>
      <ol className="timeline">
        {items.map((item, index) => (
          <li key={index} className="timeline-item">
            <EditableScope field={`items.${index}`}>
              <div className="timeline-card">
                <time dateTime={item.date} className="timeline-date">
                  <EditableMark field="date">
                    {formatDate(item.date)}
                  </EditableMark>
                </time>
                <Heading
                  level={
                    block.heading
                      ? getChildHeadingLevel(headingLevel)
                      : headingLevel
                  }
                  className="timeline-title"
                >
                  <EditableText field="title">{item.title}</EditableText>
                </Heading>
                {item.description && (
                  <div className="timeline-description">{item.description}</div>
                )}
                {item.image && (
                  <EditableMark field="image">
                    <ImageObject
                      {...item.image}
                      place="timeline"
                      layout={{
                        container: block.container,
                        columns: 2,
                        columnsFrom: 768,
                      }}
                    />
                  </EditableMark>
                )}
              </div>
            </EditableScope>
          </li>
        ))}
      </ol>
    </BlockWrapper>
  );
}
