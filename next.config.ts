import type { NextConfig } from "next";
import { IMAGE_SIZES, LARGEST_RENDER, type ImageSize } from "./src/image-sizes";

/** Next.js only makes files in the widths listed here */
const widths = [
  // Smaller copies, for "auto"
  ...[32, 48, 64, 96, 128, 256, 384],
  ...[640, 800, 960, 1280, 1600, 2048, 2560, 3200],
  // Exact widths set in src/image-sizes.ts
  ...Object.values(IMAGE_SIZES).flatMap(({ render }: ImageSize) =>
    render === "auto" ? [] : [Number(render)],
  ),
].filter((width) => width < LARGEST_RENDER);

const getWidths = (isUsed: (width: number) => boolean) =>
  [...new Set([...widths, LARGEST_RENDER])]
    .filter(isUsed)
    .sort((a, b) => a - b);

const nextConfig: NextConfig = {
  images: {
    imageSizes: getWidths((width) => width < 640),
    deviceSizes: getWidths((width) => width >= 640),
  },
};

export default nextConfig;
