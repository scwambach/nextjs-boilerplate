"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableText } from "@/components/utility/Editable";
import type { BlockProps } from "@/utils/types";
import { getNextTab } from "./logic";
import "./styles.scss";

export interface TabItem {
  label: string;
  content: ReactNode;
}

export interface TabsProps extends BlockProps {
  items: TabItem[];
}

export default function Tabs({ items, ...block }: TabsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const nextIndex = getNextTab(e.key, activeIndex, items.length);
    if (nextIndex === null) return;

    e.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <BlockWrapper {...block}>
      <div className="tabs">
        <div
          role="tablist"
          aria-label={block.heading ?? "Tabs"}
          className="tabs-list"
          onKeyDown={handleKeyDown}
        >
          {items.map((item, index) => (
            <button
              key={index}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              className="tabs-tab"
              aria-selected={index === activeIndex}
              aria-controls={`${id}-panel-${index}`}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => setActiveIndex(index)}
            >
              <EditableText field={`items.${index}.label`}>
                {item.label}
              </EditableText>
            </button>
          ))}
        </div>
        {items.map((item, index) => (
          <div
            key={index}
            role="tabpanel"
            id={`${id}-panel-${index}`}
            className="tabs-panel"
            aria-labelledby={`${id}-tab-${index}`}
            tabIndex={0}
            hidden={index !== activeIndex}
          >
            {item.content}
          </div>
        ))}
      </div>
    </BlockWrapper>
  );
}
