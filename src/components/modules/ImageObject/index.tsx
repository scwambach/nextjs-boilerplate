import Image from "next/image";
import type { ImagePlace } from "@/image-sizes";
import type { ImageData, PictureLayout } from "@/utils/types";
import { classNames } from "@/utils/common";
import {
  getPicturePosition,
  getPlaceSizes,
  getRenderedSource,
} from "@/utils/picture";
import { getImageSize } from "./logic";
import "./styles.scss";

export interface ImageObjectProps extends ImageData {
  /** Fills the nearest positioned parent, cropping to fit */
  cover?: boolean;
  /** Its name in src/image-sizes.ts, which decides how big it is */
  place?: ImagePlace;
  /** The container and columns it sits in, when it fills its space */
  layout?: PictureLayout;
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
  place,
  layout,
  className,
}: ImageObjectProps) {
  const size = getImageSize(src, width, height);
  const file = getRenderedSource(place, src);
  // An exact file is used as it is, so there is nothing to pick from
  const source = file ? { src: file, unoptimized: true } : { src };
  const sizes = place ? getPlaceSizes(place, size, layout) : "100vw";

  if (cover) {
    return (
      <Image
        {...source}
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
    <Image
      {...source}
      alt={alt}
      {...size}
      sizes={sizes}
      className={className}
    />
  );
}
