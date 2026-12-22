import { getSmallPicture } from "@/utils/picture";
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

/** Posters can't change with the screen, so one size has to suit them all */
const POSTER_WIDTH = 600;

/**
 * Gets the address of a poster image
 * @param poster - Poster image
 * @param width - Half the width of the copy to use
 * @returns Image address, if there is one
 */
export const getPosterUrl = (
  poster?: ImageData,
  width = POSTER_WIDTH,
): string | undefined => {
  const src = typeof poster?.src === "object" ? poster.src.src : poster?.src;
  return src && getSmallPicture(src, width).src;
};
