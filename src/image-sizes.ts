/*
 * EVERY IMAGE SIZE ON THE SITE
 *
 * Change a number here and save. The page and the size of the file visitors
 * download both follow, so there is nothing else to update.
 *
 * width   The widest it is shown, in pixels. "full" fills the space it is in.
 *         Pictures always shrink to fit smaller screens.
 * height  How tall it is shown, in pixels.
 * shape   Width / height of the space it fills. The picture is trimmed to fit.
 *         1 is a square, 16 / 9 is wide, 3 / 4 is tall.
 */
export const IMAGE_SIZES = {
  // Blocks
  card: { width: "full", shape: 16 / 9 },
  gallery: { width: "full", shape: 1 },
  person: { width: "full", shape: 4 / 3 },
  river: { width: "full", shape: 16 / 9 },
  eventPoster: { width: 160, shape: 16 / 9 },
  timeline: { width: "full" },
  bannerSide: { width: "full" },

  // Pictures inside words, such as a blog post
  text: { width: "full" },

  // Logos
  headerLogo: { height: 44, width: 192 },
  logoRow: { height: 48, width: "full" },
  logoBanner: { width: 320 },

  // Round photos of authors, and of the person in a quote
  avatarSmall: { width: 32 },
  avatarMedium: { width: 48 },
  avatarLarge: { width: 64 },
} satisfies Record<string, ImageSize>;

/** The widest file ever sent, even to big, sharp screens */
export const LARGEST_DOWNLOAD = 2048;

export interface ImageSize {
  width: number | "full";
  height?: number;
  shape?: number;
}

export type ImagePlace = keyof typeof IMAGE_SIZES;
