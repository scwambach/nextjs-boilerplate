import type { ImageData } from "@/utils/types";

export interface SavedImage extends ImageData {
  src: string;
}

const photo = (name: string, width = 1500, height = 800): SavedImage => ({
  src: `/images/${name}`,
  alt: "",
  width,
  height,
});

/** Pictures that come with the site, in public/images */
export const SITE_IMAGES: SavedImage[] = [
  photo("nature.webp", 900, 500),
  photo("placeholder2.webp"),
  photo("placeholder3.webp"),
  photo("placeholder5.webp"),
  photo("placeholder6.webp"),
  photo("photo.jpg", 1201, 675),
  photo("logoipsum-230.svg", 176, 84),
  photo("logoipsum-231.svg", 74, 60),
  photo("logoipsum-232.svg", 103, 52),
  photo("logoipsum-300.svg", 80, 80),
];
