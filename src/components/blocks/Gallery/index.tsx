"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/modules/Button";
import ImageObject from "@/components/modules/ImageObject";
import BlockWrapper from "@/components/utility/BlockWrapper";
import Dialog from "@/components/utility/Dialog";
import { EditableMark } from "@/components/utility/Editable";
import Grid from "@/components/utility/Grid";
import type { BlockProps, ColumnCount, ImageData } from "@/utils/types";
import { getNextImage } from "./logic";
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
  const isOpen = activeIndex !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      setActiveIndex((index) =>
        index === null ? null : getNextImage(e.key, index, items.length),
      );
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, items.length]);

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
                shape={1}
              />
            </EditableMark>
          </button>
        ))}
      </Grid>
      {isOpen && (
        <Dialog
          isOpen
          onClose={close}
          title={`Image ${activeIndex + 1} of ${items.length}`}
          size="large"
          actions={
            items.length > 1 && (
              <>
                <Button
                  label="Previous"
                  variant="secondary"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex(activeIndex - 1)}
                />
                <Button
                  label="Next"
                  disabled={activeIndex === items.length - 1}
                  onClick={() => setActiveIndex(activeIndex + 1)}
                />
              </>
            )
          }
        >
          <figure className="gallery-figure">
            <ImageObject {...items[activeIndex]} sizes="min(100vw, 900px)" />
            <figcaption aria-live="polite">{items[activeIndex].alt}</figcaption>
          </figure>
        </Dialog>
      )}
    </BlockWrapper>
  );
}
