import type { CSSProperties } from "react";
import { MAX_BYTES, sendPhoto } from "@/components/editor/PicturePicker/logic";
import type { SavedImage } from "@/content/images";
import { getPicturePosition, NO_CROP } from "@/utils/picture";
import type { PictureCrop, PictureHotspot } from "@/utils/types";

/** The least that can be kept, as a share of the original */
const MIN_SIZE = 0.05;
/** Drawings have no size of their own, so cropped copies are made this big */
const DRAWING_SIDE = 1600;

export type Side = keyof PictureCrop;

export interface Shape {
  crop: PictureCrop;
  hotspot?: PictureHotspot;
}

const OPPOSITE: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

const limit = (value: number, min: number, max: number): number =>
  // Rounded so saved numbers stay short
  Number(Math.min(max, Math.max(min, value)).toFixed(4));

/** Where the hotspot starts out */
export const START_HOTSPOT: PictureHotspot = {
  x: 0.5,
  y: 0.5,
  width: 0.4,
  height: 0.4,
};

/**
 * Keeps the hotspot inside the part that isn't cropped off
 * @param hotspot - Hotspot
 * @param crop - Crop
 * @returns Hotspot that fits
 */
export const fitHotspot = (
  hotspot: PictureHotspot,
  crop: PictureCrop,
): PictureHotspot => {
  const width = limit(hotspot.width, MIN_SIZE, 1 - crop.left - crop.right);
  const height = limit(hotspot.height, MIN_SIZE, 1 - crop.top - crop.bottom);
  return {
    x: limit(hotspot.x, crop.left + width / 2, 1 - crop.right - width / 2),
    y: limit(hotspot.y, crop.top + height / 2, 1 - crop.bottom - height / 2),
    width,
    height,
  };
};

/**
 * Drags one or two sides of the crop
 * @param crop - Crop before dragging
 * @param sides - Sides being dragged
 * @param dx - Distance across, as a share of the picture
 * @param dy - Distance down, as a share of the picture
 * @returns New crop
 */
export const dragCrop = (
  crop: PictureCrop,
  sides: Side[],
  dx: number,
  dy: number,
): PictureCrop => {
  const moves: PictureCrop = { left: dx, right: -dx, top: dy, bottom: -dy };
  const result = { ...crop };
  sides.forEach((side) => {
    result[side] = limit(
      crop[side] + moves[side],
      0,
      1 - crop[OPPOSITE[side]] - MIN_SIZE,
    );
  });
  return result;
};

/** Moves the whole crop without changing its size */
export const moveCrop = (
  crop: PictureCrop,
  dx: number,
  dy: number,
): PictureCrop => {
  const across = limit(dx, -crop.left, crop.right);
  const down = limit(dy, -crop.top, crop.bottom);
  return {
    top: limit(crop.top + down, 0, 1),
    right: limit(crop.right - across, 0, 1),
    bottom: limit(crop.bottom - down, 0, 1),
    left: limit(crop.left + across, 0, 1),
  };
};

/** Moves the hotspot */
export const moveHotspot = (
  hotspot: PictureHotspot = START_HOTSPOT,
  dx: number,
  dy: number,
): PictureHotspot => ({ ...hotspot, x: hotspot.x + dx, y: hotspot.y + dy });

/** Makes the hotspot bigger or smaller around its center */
export const resizeHotspot = (
  hotspot: PictureHotspot = START_HOTSPOT,
  dx: number,
  dy: number,
): PictureHotspot => ({
  ...hotspot,
  width: hotspot.width + dx * 2,
  height: hotspot.height + dy * 2,
});

export const isCropped = (crop: PictureCrop = NO_CROP): boolean =>
  Object.values(crop).some((cut) => cut > 0);

const isSame = (a: PictureCrop, b: PictureCrop): boolean =>
  (Object.keys(a) as Side[]).every((side) => a[side] === b[side]);

const percent = (share: number) => `${share * 100}%`;

/**
 * Lays out a preview the way a block of that shape will show the picture
 * @param shape - Crop and hotspot
 * @param pictureRatio - Width of the original divided by its height
 * @param boxRatio - Width of the preview divided by its height
 * @returns Styles for the kept part, and for the picture inside it
 */
export const getPreviewStyles = (
  { crop, hotspot }: Shape,
  pictureRatio: number,
  boxRatio: number,
): { part: CSSProperties; picture: CSSProperties } => {
  const keptWidth = 1 - crop.left - crop.right;
  const keptHeight = 1 - crop.top - crop.bottom;
  const ratio = (pictureRatio * keptWidth) / keptHeight;
  const width = Math.max(1, ratio / boxRatio);
  const height = Math.max(1, boxRatio / ratio);
  const [x, y] = (getPicturePosition({ crop, hotspot }) ?? "50% 50%")
    .split(" ")
    .map((value) => parseFloat(value) / 100);
  return {
    part: {
      width: percent(width),
      height: percent(height),
      left: percent((1 - width) * x),
      top: percent((1 - height) * y),
    },
    picture: {
      width: percent(1 / keptWidth),
      height: percent(1 / keptHeight),
      left: percent(-crop.left / keptWidth),
      top: percent(-crop.top / keptHeight),
    },
  };
};

/** Draws the kept part of a picture as a new file */
const cropPhoto = async (
  picture: HTMLImageElement,
  src: string,
  crop: PictureCrop,
): Promise<Blob> => {
  const { naturalWidth, naturalHeight } = picture;
  const keptWidth = naturalWidth * (1 - crop.left - crop.right);
  const keptHeight = naturalHeight * (1 - crop.top - crop.bottom);
  const isDrawing = src.endsWith(".svg");
  const scale = isDrawing ? DRAWING_SIDE / Math.max(keptWidth, keptHeight) : 1;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(keptWidth * scale));
  canvas.height = Math.max(1, Math.round(keptHeight * scale));
  canvas
    .getContext("2d")
    ?.drawImage(
      picture,
      -crop.left * naturalWidth * scale,
      -crop.top * naturalHeight * scale,
      naturalWidth * scale,
      naturalHeight * scale,
    );

  // Everything but JPG may have see-through parts, which JPG would fill in
  const type = /\.jpe?g$/.test(src) ? "image/jpeg" : "image/webp";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.92),
  );
  if (!blob) throw new Error("Couldn't crop that picture.");
  if (blob.size > MAX_BYTES) {
    throw new Error("That picture is too big. Try cropping more off.");
  }
  return blob;
};

/**
 * Applies a crop and hotspot. The original is kept, so both can be changed
 * or taken off later.
 * @param image - Picture as it is saved now
 * @param picture - The original, already loaded
 * @param shape - New crop and hotspot
 * @returns Picture to save
 */
export const applyShape = async (
  image: SavedImage,
  picture: HTMLImageElement,
  { crop, hotspot }: Shape,
): Promise<SavedImage> => {
  const original = image.original ?? image.src;
  const base = { alt: image.alt, ...(hotspot && { hotspot }) };
  const { naturalWidth, naturalHeight } = picture;

  if (!isCropped(crop)) {
    return {
      src: original,
      width: naturalWidth,
      height: naturalHeight,
      ...base,
    };
  }
  const isUnchanged = image.crop && isSame(image.crop, crop);
  return {
    src: isUnchanged
      ? image.src
      : await sendPhoto(await cropPhoto(picture, original, crop), true),
    width: Math.max(1, Math.round(naturalWidth * (1 - crop.left - crop.right))),
    height: Math.max(
      1,
      Math.round(naturalHeight * (1 - crop.top - crop.bottom)),
    ),
    ...base,
    original,
    crop,
  };
};
