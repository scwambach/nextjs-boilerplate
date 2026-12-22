import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Widths to make copies in. The last is the widest a picture is ever sent,
    // even to very big, sharp screens.
    deviceSizes: [640, 800, 960, 1280, 1600, 2048],
  },
};

export default nextConfig;
