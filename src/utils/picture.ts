import type { ImageData, PictureCrop } from "./types";

export const NO_CROP: PictureCrop = { top: 0, right: 0, bottom: 0, left: 0 };

const limit = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Finds where one direction of a picture sits so the hotspot stays in view.
 * The whole hotspot shows whenever there is room for it.
 */
const getShare = (
  center: number,
  size: number,
  cutBefore: number,
  cutAfter: number,
): number => {
  const kept = 1 - cutBefore - cutAfter;
  const start = limit((center - size / 2 - cutBefore) / kept);
  const end = limit((center + size / 2 - cutBefore) / kept);
  const room = 1 - (end - start);
  return room > 0.001 ? start / room : 0.5;
};

/**
 * Gets the CSS object-position that keeps a picture's hotspot in view
 * @param image - Picture, with a hotspot measured on the uncropped original
 * @returns Position such as "20% 50%", or undefined without a hotspot
 */
export const getPicturePosition = ({
  hotspot,
  crop = NO_CROP,
}: Pick<ImageData, "hotspot" | "crop">): string | undefined => {
  if (!hotspot) return undefined;
  const { x, y, width, height } = hotspot;
  return [
    getShare(x, width, crop.left, crop.right),
    getShare(y, height, crop.top, crop.bottom),
  ]
    .map((share) => `${Number((share * 100).toFixed(2))}%`)
    .join(" ");
};
