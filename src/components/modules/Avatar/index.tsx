"use client";

import React from "react";
import { IMAGE_SIZES } from "@/image-sizes";
import { getSmallPicture } from "@/utils/picture";
import { getInitials, getColorFromName } from "./logic";
import "./styles.scss";

export type AvatarSize = "small" | "medium" | "large";

const PLACES = {
  small: "avatarSmall",
  medium: "avatarMedium",
  large: "avatarLarge",
} as const;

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
          // Twice as wide, since wide photos are trimmed to a circle
          {...getSmallPicture(src, IMAGE_SIZES[PLACES[size]].width * 2)}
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
