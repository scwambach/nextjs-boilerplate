import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";

/** The four theme colors defined in globals.css */
export type ThemeColor = "primary" | "secondary" | "tertiary" | "quaternary";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type ColumnCount = 1 | 2 | 3 | 4 | 5 | 6;

export type ContainerSize = "narrow" | "normal" | "wide";

/** How much is cut off each side, as shares of the original, e.g. 0.25 */
export interface PictureCrop {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** The part to keep in view: its center and size, as shares of the original */
export interface PictureHotspot {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageData {
  src: string | StaticImageData;
  alt: string;
  width?: number;
  height?: number;
  /** Address of the uncropped picture, when `src` is a cropped copy */
  original?: string;
  crop?: PictureCrop;
  hotspot?: PictureHotspot;
}

/** Where a picture sits, used to work out how wide it can get */
export interface PictureLayout {
  container?: ContainerSize;
  columns?: number;
  /** Screen width where the columns start. Leave out inside a Grid. */
  columnsFrom?: number;
}

export interface LinkData {
  label: string;
  href: string;
}

/** Props shared by every section-level block */
export interface BlockProps {
  id?: string;
  className?: string;
  bgColor?: ThemeColor;
  container?: ContainerSize;
  heading?: string;
  headingLevel?: HeadingLevel;
  subheading?: ReactNode;
}
