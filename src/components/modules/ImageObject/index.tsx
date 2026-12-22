import Image from "next/image";
import type { ImageData, PictureLayout } from "@/utils/types";
import { classNames } from "@/utils/common";
import {
  getPicturePosition,
  getPictureSizes,
  getStretch,
} from "@/utils/picture";
import { getImageSize } from "./logic";
import "./styles.scss";

export interface ImageObjectProps extends ImageData {
  /** Fills the nearest positioned parent, cropping to fit */
  cover?: boolean;
  /** Where it sits, which decides how big a copy is downloaded */
  layout?: PictureLayout;
  /** Width divided by height of the space it covers */
  shape?: number;
  /** Exact width, such as "240px". Used instead of `layout`. */
  sizes?: string;
  className?: string;
}

export default function ImageObject({
  src,
  alt,
  width,
  height,
  crop,
  hotspot,
  cover = false,
  layout,
  shape,
  sizes: fixedSizes,
  className,
}: ImageObjectProps) {
  const size = getImageSize(src, width, height);
  const sizes =
    fixedSizes ??
    (layout ? getPictureSizes(layout, getStretch(size, shape)) : "100vw");

  if (cover) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className={classNames("image-cover", className)}
        style={{ objectPosition: getPicturePosition({ crop, hotspot }) }}
      />
    );
  }

  // next/image needs a known size, so fall back when there isn't one
  if (!size) {
    return <img src={src as string} alt={alt} className={className} />;
  }

  return (
    <Image src={src} alt={alt} {...size} sizes={sizes} className={className} />
  );
}
