import type { NextConfig } from "next";
import { LARGEST_DOWNLOAD } from "./src/image-sizes";

const nextConfig: NextConfig = {
  images: {
    // Widths to make copies in
    deviceSizes: [
      ...[640, 800, 960, 1280, 1600, 2048, 2560, 3200].filter(
        (width) => width < LARGEST_DOWNLOAD,
      ),
      LARGEST_DOWNLOAD,
    ],
  },
};

export default nextConfig;
