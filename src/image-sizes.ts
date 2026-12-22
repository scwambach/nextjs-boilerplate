/*
 * EVERY IMAGE SIZE ON THE SITE
 *
 * render  THE FILE. How many pixels wide the image file itself is made.
 *         Set a number, such as 800, and everyone gets a file that wide.
 *         "auto" makes several, and each screen picks the one that fits.
 *         Files are never trimmed, so the height follows by itself.
 *         Restart `npm run dev` after changing one.
 *
 * The rest is only how big it looks on the page:
 *
 * width   The widest it is shown, in pixels. "full" fills the space it is in.
 *         Pictures always shrink to fit smaller screens.
 * height  How tall it is shown, in pixels.
 * shape   Width / height of the space it fills. The picture is trimmed to fit.
 *         1 is a square, 16 / 9 is wide, 3 / 4 is tall.
 */
export const IMAGE_SIZES = {
  // Blocks
  card: { render: "500", width: "full", shape: 16 / 9 },
  gallery: { render: "900", width: "full", shape: 1 },
  person: { render: "1000", width: "full", shape: 4 / 3 },
  river: { render: "1200", width: "full", shape: 16 / 9 },
  eventPoster: { render: "480", width: 160, shape: 16 / 9 },
  timeline: { render: "1200", width: "full" },
  bannerSide: { render: "1200", width: "full" },

  // Behind the words in banners
  background: { render: "2000" },

  // Opened on top of the page: gallery pictures and event posters
  lightbox: { render: "auto" },

  // Shown before a video plays
  videoPoster: { render: 1280 },
  videoBackground: { render: 2048 },

  // Pictures inside words, such as a blog post
  text: { render: "900", width: "full" },

  // Logos
  headerLogo: { render: "auto", height: 44, width: 192 },
  logoRow: { render: "300", height: 48, width: "full" },
  logoBanner: { render: "640", width: 320 },

  // Round photos of authors, and of the person in a quote
  avatarSmall: { render: "50", width: 32 },
  avatarMedium: { render: "100", width: 48 },
  avatarLarge: { render: "120", width: 64 },
} satisfies Record<string, ImageSize>;

/** The widest file ever made, whatever `render` says */
export const LARGEST_RENDER = 2048;

export interface ImageSize {
  /** Quotes around the number are fine too */
  render: number | `${number}` | "auto";
  width?: number | "full";
  height?: number;
  shape?: number;
}

export type ImagePlace = keyof typeof IMAGE_SIZES;
