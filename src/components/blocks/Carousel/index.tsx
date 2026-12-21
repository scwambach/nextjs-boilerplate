"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import Banner, { type BannerProps } from "@/components/blocks/Banner";
import Dots from "@/components/modules/Dots";
import { EditableScope } from "@/components/utility/Editable";
import { useEditable } from "@/components/utility/Editable/context";
import { classNames } from "@/utils/common";
import { startAutoplay } from "./logic";
import "./styles.scss";

export interface CarouselProps {
  id?: string;
  className?: string;
  /** Describes the carousel to screen readers */
  label?: string;
  items: BannerProps[];
  /** Milliseconds between slides */
  interval?: number;
}

export default function Carousel({
  id,
  className,
  label = "Featured",
  items,
  interval = 7000,
}: CarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const { tools } = useEditable("items");
  const isEditing = tools !== null;
  const count = items.length;

  // Restarts on every slide change, so a chosen slide gets its full time
  useEffect(() => {
    if (isPaused || isHeld || isEditing || count < 2) return;
    return startAutoplay(
      () => setActiveIndex((activeIndex + 1) % count),
      interval,
    );
  }, [activeIndex, count, interval, isEditing, isHeld, isPaused]);

  return (
    <section
      id={id}
      className={classNames("carousel", className)}
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setIsHeld(true)}
      onMouseLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
    >
      <div
        className="carousel-track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {items.map((item, index) => (
          <div
            key={index}
            className="carousel-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            inert={index !== activeIndex}
          >
            <EditableScope field={`items.${index}`}>
              <Banner {...item} />
            </EditableScope>
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="carousel-controls">
          <button
            type="button"
            className="carousel-toggle"
            onClick={() => setIsPaused(!isPaused)}
            aria-label={isPaused ? "Play slides" : "Pause slides"}
          >
            {isPaused ? (
              <PlayIcon size={16} weight="fill" />
            ) : (
              <PauseIcon size={16} weight="fill" />
            )}
          </button>
          <Dots
            count={count}
            activeIndex={activeIndex}
            onSelect={setActiveIndex}
          />
        </div>
      )}
    </section>
  );
}
