import Image from "next/image";
import type { ImageData } from "@/utils/types";
import { classNames } from "@/utils/common";
import { getPicturePosition } from "@/utils/picture";
import { getImageSize } from "./logic";
import "./styles.scss";

export interface ImageObjectProps extends ImageData {
  /** Fills the nearest positioned parent, cropping to fit */
  cover?: boolean;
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
  sizes = "100vw",
  className,
}: ImageObjectProps) {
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

  const size = getImageSize(src, width, height);

  // next/image needs a known size, so fall back when there isn't one
  if (!size) {
    return <img src={src as string} alt={alt} className={className} />;
  }

  return (
    <Image src={src} alt={alt} {...size} sizes={sizes} className={className} />
  );
}
