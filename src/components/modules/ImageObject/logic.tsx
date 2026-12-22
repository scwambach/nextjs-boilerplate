import type { ImageData } from "@/utils/types";

/**
 * Finds the size to give next/image
 * @param src - Image address or imported image
 * @param width - Width override
 * @param height - Height override
 * @returns Image size, or null when it is not known
 */
export const getImageSize = (
  src: ImageData["src"],
  width?: number,
  height?: number,
): { width: number; height: number } | null => {
  if (width && height) return { width, height };
  if (typeof src === "string") return null;
  return { width: src.width, height: src.height };
};
