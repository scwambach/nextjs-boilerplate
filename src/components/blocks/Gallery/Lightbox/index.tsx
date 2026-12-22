"use client";

import { CaretLeftIcon, CaretRightIcon, XIcon } from "@phosphor-icons/react";
import {
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import ImageObject from "@/components/modules/ImageObject";
import { getImageSize } from "@/components/modules/ImageObject/logic";
import type { ImageData } from "@/utils/types";
import { getNextImage } from "../logic";

/** How far a finger has to move to count as a swipe */
const SWIPE = 50;

export interface LightboxProps {
  items: ImageData[];
  /** Which picture is showing */
  index: number;
  onMove: (index: number) => void;
  onClose: () => void;
}

/** One picture at a time, as big as the screen allows */
export default function Lightbox({
  items,
  index,
  onMove,
  onClose,
}: LightboxProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const item = items[index];
  const size = getImageSize(item.src, item.width, item.height);
  const hasMany = items.length > 1;

  useEffect(() => {
    closeRef.current?.focus();
    // Stops the page behind from scrolling
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Greyed-out buttons ignore keys, so move off one to keep the arrows working
  useEffect(() => {
    if (document.activeElement?.matches(".lightbox-button:disabled")) {
      boxRef.current?.focus();
    }
  }, [index]);

  const move = (key: string) => {
    const next = getNextImage(key, index, items.length);
    if (next !== index) onMove(next);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") return onClose();
    if (e.key !== "Tab") return move(e.key);

    const buttons = [
      ...(boxRef.current?.querySelectorAll<HTMLElement>(
        "button:not(:disabled)",
      ) ?? []),
    ];
    const last = buttons.length - 1;
    const current = buttons.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey
      ? current <= 0
        ? last
        : current - 1
      : current >= last
        ? 0
        : current + 1;
    e.preventDefault();
    buttons[next]?.focus();
  };

  return createPortal(
    <div
      ref={boxRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Image ${index + 1} of ${items.length}`}
      // Lets keys work after clicking the empty space
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onTouchStart={(e) => {
        const { clientX, clientY } = e.touches[0];
        // Two fingers are zooming, not swiping
        touch.current =
          e.touches.length === 1 ? { x: clientX, y: clientY } : null;
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const { clientX, clientY } = e.changedTouches[0];
        const dx = clientX - touch.current.x;
        const dy = clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) return;
        move(dx < 0 ? "ArrowRight" : "ArrowLeft");
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className="lightbox-button lightbox-close"
        aria-label="Close"
        onClick={onClose}
      >
        <XIcon size={24} weight="bold" />
      </button>
      <div
        className="lightbox-stage"
        style={
          size
            ? ({
                "--picture-width": `${size.width}px`,
                "--picture-shape": size.width / size.height,
              } as CSSProperties)
            : undefined
        }
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {hasMany && (
          <button
            type="button"
            className="lightbox-button lightbox-previous"
            aria-label="Previous"
            disabled={index === 0}
            onClick={() => move("ArrowLeft")}
          >
            <CaretLeftIcon size={24} weight="bold" />
          </button>
        )}
        <ImageObject key={index} {...item} place="lightbox" />
        {hasMany && (
          <button
            type="button"
            className="lightbox-button lightbox-next"
            aria-label="Next"
            disabled={index === items.length - 1}
            onClick={() => move("ArrowRight")}
          >
            <CaretRightIcon size={24} weight="bold" />
          </button>
        )}
      </div>
      <p className="lightbox-words" aria-live="polite">
        {hasMany && (
          <span>
            {index + 1} / {items.length}
          </span>
        )}
        {item.alt && <span>{item.alt}</span>}
      </p>
    </div>,
    document.body,
  );
}
