"use client";

import React from "react";
import { getSmallPicture } from "@/utils/picture";
import { getInitials, getColorFromName } from "./logic";
import "./styles.scss";

export type AvatarSize = "small" | "medium" | "large";

/** Room for wide photos, which are trimmed to a circle */
const PHOTO_WIDTHS: Record<AvatarSize, number> = {
  small: 64,
  medium: 96,
  large: 128,
};

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  alt?: string;
  /** Which part of the image to keep in view, as a CSS object-position */
  position?: string;
}

export default function Avatar({
  name,
  src,
  size = "medium",
  alt,
  position,
}: AvatarProps) {
  const initials = getInitials(name);
  const backgroundColor = getColorFromName(name);

  if (src) {
    return (
      <div className={`avatar avatar-${size}`}>
        <img
          {...getSmallPicture(src, PHOTO_WIDTHS[size])}
          alt={alt || name}
          className="avatar-image"
          style={{ objectPosition: position }}
        />
      </div>
    );
  }

  return (
    <div
      className={`avatar avatar-${size} avatar-initials`}
      style={{ backgroundColor }}
      aria-label={`Avatar for ${name}`}
    >
      <span className="avatar-text">{initials}</span>
    </div>
  );
}
