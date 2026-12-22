"use client";

import { useRef, useState } from "react";
import ImageObject from "@/components/modules/ImageObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
import { EditableMark } from "@/components/utility/Editable";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount, ImageData } from "@/utils/types";
import Lightbox from "./Lightbox";
import "./styles.scss";

export interface GalleryProps extends BlockProps {
  items: ImageData[];
  columns?: ColumnCount;
}

export default function Gallery({
  items,
  columns = 4,
  ...block
}: GalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setActiveIndex(null);
    triggerRef.current?.focus();
  };

  return (
    <BlockWrapper {...block}>
      <Grid columns={columns}>
        {items.map((item, index) => (
          <button
            key={index}
            type="button"
            className="gallery-item"
            aria-label={`View image ${index + 1}: ${item.alt}`}
            onClick={(e) => {
              triggerRef.current = e.currentTarget;
              setActiveIndex(index);
            }}
          >
            <EditableMark field={`items.${index}`}>
              <ImageObject
                {...item}
                alt=""
                cover
                layout={{ container: block.container, columns }}
                place="gallery"
              />
            </EditableMark>
          </button>
        ))}
      </Grid>
      {activeIndex !== null && (
        <Lightbox
          items={items}
          index={activeIndex}
          onMove={setActiveIndex}
          onClose={close}
        />
      )}
    </BlockWrapper>
  );
}
