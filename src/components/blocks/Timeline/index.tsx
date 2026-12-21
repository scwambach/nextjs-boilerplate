import type { ReactNode } from "react";
import ImageObject from "@/components/modules/ImageObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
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
        {items.map((item) => (
          <li key={`${item.date}-${item.title}`} className="timeline-item">
            <div className="timeline-card">
              <time dateTime={item.date} className="timeline-date">
                {formatDate(item.date)}
              </time>
              <Heading
                level={
                  block.heading
                    ? getChildHeadingLevel(headingLevel)
                    : headingLevel
                }
                className="timeline-title"
              >
                {item.title}
              </Heading>
              {item.description && (
                <div className="timeline-description">{item.description}</div>
              )}
              {item.image && (
                <ImageObject
                  {...item.image}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
              )}
            </div>
          </li>
        ))}
      </ol>
    </BlockWrapper>
  );
}
