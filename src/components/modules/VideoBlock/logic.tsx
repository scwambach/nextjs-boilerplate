import type { ImagePlace } from "@/image-sizes";
import { getRenderedSource } from "@/utils/picture";
import type { ImageData } from "@/utils/types";

/**
 * Gets the player address for a YouTube or Vimeo page
 * @param url - Video address
 * @returns Player address, or null for video files
 */
export const getEmbedUrl = (url: string): string | null => {
  const youTube =
    /^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(
      url,
    );
  if (youTube) return `https://www.youtube-nocookie.com/embed/${youTube[1]}`;

  const vimeo = /^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/.exec(url);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  return null;
};

/**
 * Gets the address of a poster image
 * @param poster - Poster image
 * @param place - Its name in src/image-sizes.ts
 * @returns Image address, if there is one
 */
export const getPosterUrl = (
  poster?: ImageData,
  place: ImagePlace = "videoPoster",
): string | undefined => {
  if (!poster?.src) return undefined;
  const src = typeof poster.src === "object" ? poster.src.src : poster.src;
  return getRenderedSource(place, src) ?? src;
};
