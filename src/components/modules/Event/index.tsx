"use client";

import { useRef, useState } from "react";
import Button, { type ButtonProps } from "@/components/modules/Button";
import ImageObject from "@/components/modules/ImageObject";
import LinkObject from "@/components/modules/LinkObject";
import Dialog from "@/components/utility/Dialog";
import Heading from "@/components/utility/Heading";
import type { HeadingLevel, ImageData } from "@/utils/types";
import { formatTime, getDateParts } from "@/utils/common";
import { getMapLink, getTimeText } from "./logic";
import "./styles.scss";

export interface EventProps {
  title: string;
  headingLevel?: HeadingLevel;
  /** ISO date, e.g. "2026-08-19" */
  date: string;
  /** 24-hour times, e.g. "19:30" */
  startTime: string;
  endTime?: string;
  doorsOpenTime?: string;
  location?: { name: string; address?: string };
  poster?: ImageData;
  links?: ButtonProps[];
}

export default function Event({
  title,
  headingLevel = 3,
  date,
  startTime,
  endTime,
  doorsOpenTime,
  location,
  poster,
  links,
}: EventProps) {
  const [isPosterOpen, setIsPosterOpen] = useState(false);
  const posterButtonRef = useRef<HTMLButtonElement>(null);
  const dateParts = getDateParts(date);

  const closePoster = () => {
    setIsPosterOpen(false);
    posterButtonRef.current?.focus();
  };

  return (
    <article className="event">
      <time dateTime={date} className="event-date">
        {dateParts ? (
          <>
            <span>{dateParts.month}</span>
            <span className="event-day">{dateParts.day}</span>
            <span>{dateParts.year}</span>
          </>
        ) : (
          date
        )}
      </time>
      {poster && (
        <>
          <button
            ref={posterButtonRef}
            type="button"
            className="event-poster"
            onClick={() => setIsPosterOpen(true)}
            aria-label={`View poster for ${title}`}
          >
            <ImageObject {...poster} alt="" cover sizes="160px" />
          </button>
          <Dialog
            isOpen={isPosterOpen}
            onClose={closePoster}
            title={title}
            size="large"
          >
            <ImageObject {...poster} />
          </Dialog>
        </>
      )}
      <div className="event-info">
        <Heading level={headingLevel} className="event-title">{title}</Heading>
        {location && (
          <p>
            {location.name}
            {location.address && (
              <>
                <br />
                <LinkObject href={getMapLink(location.address)}>
                  {location.address}
                </LinkObject>
              </>
            )}
          </p>
        )}
        <p>{getTimeText(startTime, endTime)}</p>
        {doorsOpenTime && <p>Doors open at {formatTime(doorsOpenTime)}</p>}
      </div>
      {links && links.length > 0 && (
        <div className="button-group">
          {links.map((link) => (
            <Button key={link.label} {...link} />
          ))}
        </div>
      )}
    </article>
  );
}
