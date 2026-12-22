import type { CSSProperties } from "react";
import { getImageProps } from "next/image";
import {
  IMAGE_SIZES,
  LARGEST_RENDER,
  type ImagePlace,
  type ImageSize,
} from "@/image-sizes";
import type {
  ContainerSize,
  ImageData,
  PictureCrop,
  PictureLayout,
} from "./types";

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

/** The same widths as the containers in globals.css and BlockWrapper */
const CONTAINER_WIDTHS: Record<ContainerSize, number> = {
  narrow: 800,
  normal: 1200,
  wide: 1440,
};

/**
 * Works out how wide a picture gets on each screen, so browsers download one
 * that fits instead of the biggest
 * @param layout - Where the picture sits
 * @param stretch - How much wider the picture is than its box, when trimmed
 * @param widest - Widest it is shown, if that is less than its space
 * @returns Value for the `sizes` attribute
 */
export const getPictureSizes = (
  { container = "normal", columns = 1, columnsFrom }: PictureLayout,
  stretch = 1,
  widest = Infinity,
): string => {
  // A Grid has up to two columns from 640px, and all of them from 960px
  const steps = columnsFrom
    ? [[columnsFrom, columns]]
    : [
        ...(columns > 2 ? [[960, columns]] : []),
        ...(columns > 1 ? [[640, 2]] : []),
      ];
  const getWidth = (count: number) => {
    const share = Math.ceil((100 / count) * stretch);
    const space = CONTAINER_WIDTHS[container] / count;
    const pixels = Math.ceil(Math.min(space, widest) * stretch);
    return `min(${share}vw, ${pixels}px)`;
  };
  return [
    ...steps.map(
      ([from, count]) => `(min-width: ${from}px) ${getWidth(count)}`,
    ),
    getWidth(1),
  ].join(", ");
};

/**
 * Finds how much wider a picture is than the box it fills. A wide picture in
 * a square box is trimmed, so it needs more pixels than the box is wide.
 * @param size - Size of the picture, if it is known
 * @param shape - Width of the box divided by its height
 * @returns 1 or more
 */
export const getStretch = (
  size: { width: number; height: number } | null,
  shape?: number,
): number =>
  size && shape
    ? Math.min(3, Math.max(1, size.width / size.height / shape))
    : 1;

/** Gets one entry of IMAGE_SIZES */
export const getPlaceSize = (place: ImagePlace): ImageSize =>
  IMAGE_SIZES[place];

/**
 * Works out how big a copy to download for a place in IMAGE_SIZES
 * @param place - Name of the place
 * @param size - Size of the picture, if it is known
 * @param layout - Where it sits
 * @returns Value for the `sizes` attribute
 */
export const getPlaceSizes = (
  place: ImagePlace,
  size: { width: number; height: number } | null,
  layout?: PictureLayout,
): string => {
  const { width = "full", height, shape } = getPlaceSize(place);
  const widest = width === "full" ? Infinity : width;

  if (height && size) {
    const shown = (height * size.width) / size.height;
    return `min(100vw, ${Math.ceil(Math.min(shown, widest))}px)`;
  }
  const stretch = getStretch(size, shape);
  // A set width is reached on every screen that has room for it
  return !layout && width !== "full"
    ? `min(${Math.ceil(100 * stretch)}vw, ${Math.ceil(width * stretch)}px)`
    : getPictureSizes(layout ?? {}, stretch, widest);
};

const toRem = (pixels: number) => `${pixels / 16}rem`;

/** IMAGE_SIZES as CSS variables, such as --image-card-shape */
export const IMAGE_SIZE_VARIABLES = Object.fromEntries(
  (Object.keys(IMAGE_SIZES) as ImagePlace[]).flatMap((place) => {
    const { width, height, shape } = getPlaceSize(place);
    const name = `--image-${place.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
    return [
      ...(width
        ? [[`${name}-width`, width === "full" ? "100%" : toRem(width)]]
        : []),
      ...(height ? [[`${name}-height`, toRem(height)]] : []),
      ...(shape ? [[`${name}-shape`, String(shape)]] : []),
    ];
  }),
) as CSSProperties;

/** Drawings are tiny already, and moving pictures would stop moving */
const canResize = (src: string): boolean =>
  /^\/(?!\/)/.test(src) && !/\.(svg|gif)$/i.test(src);

/**
 * Gets the one file to use when a place has a `render` width
 * @param place - Name of the place in IMAGE_SIZES
 * @param src - Address of the picture, or an imported one
 * @returns Address of a file exactly that wide, or null when `render` is
 *   "auto" or the picture can't be resized
 */
export const getRenderedSource = (
  place: ImagePlace | undefined,
  src: ImageData["src"],
): string | null => {
  const render = place ? getPlaceSize(place).render : "auto";
  const address = typeof src === "string" ? src : src.src;
  if (render === "auto" || !canResize(address)) return null;
  const width = Math.min(Number(render), LARGEST_RENDER);
  const { props } = getImageProps({ src: address, alt: "", width, height: 1 });
  // The first is that wide. The next is a double one for sharp screens.
  return props.srcSet?.split(" ")[0] ?? props.src;
};

/**
 * Gets smaller copies of a picture for a plain `<img>`
 * @param src - Address of the picture
 * @param width - Widest it is shown, in pixels
 * @returns A copy twice that wide for sharp screens, and a `srcSet` with a
 *   smaller one for other screens. The same address if it can't be resized.
 */
export const getSmallPicture = (
  src: string,
  width: number,
): { src: string; srcSet?: string } => {
  if (!canResize(src)) return { src };
  const { props } = getImageProps({ src, alt: "", width, height: width });
  return { src: props.src, srcSet: props.srcSet };
};

/**
 * Lets browsers pick a smaller copy of each picture in some words
 * @param html - Cleaned HTML
 * @param layout - Where the words sit
 * @returns HTML with sized pictures
 */
export const addPictureSizes = (html: string, layout: PictureLayout): string =>
  html.replace(
    /<img src="([^"]+)"([^>]*? width="(\d+)" height="(\d+)")/g,
    (tag, src: string, rest: string, width: string, height: string) => {
      if (!canResize(src)) return tag;
      const file = getRenderedSource("text", src);
      if (file) return `<img src="${file.replace(/&/g, "&amp;")}"${rest}`;
      const { props } = getImageProps({
        src,
        alt: "",
        width: Number(width),
        height: Number(height),
        sizes: getPlaceSizes("text", null, layout),
      });
      const [small, set] = [props.src, props.srcSet ?? ""].map((value) =>
        value.replace(/&/g, "&amp;"),
      );
      return `<img src="${small}" srcset="${set}" sizes="${props.sizes}"${rest}`;
    },
  );
