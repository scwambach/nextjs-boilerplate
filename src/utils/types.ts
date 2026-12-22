import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";

/** The four theme colors defined in globals.css */
export type ThemeColor = "primary" | "secondary" | "tertiary" | "quaternary";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type ColumnCount = 1 | 2 | 3 | 4 | 5 | 6;

export type ContainerSize = "narrow" | "normal" | "wide";

export interface ImageData {
  src: string | StaticImageData;
  alt: string;
  width?: number;
  height?: number;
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
