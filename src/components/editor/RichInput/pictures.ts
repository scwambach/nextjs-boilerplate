import { cleanHtml } from "@/content/html";
import type { SavedImage } from "@/content/images";

const parse = (html: string): DocumentFragment => {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content;
};

const toHtml = (content: DocumentFragment): string => {
  const box = document.createElement("div");
  box.append(content);
  return cleanHtml(box.innerHTML);
};

const isEmpty = (element: Element): boolean =>
  !element.textContent?.trim() && !element.querySelector("img");

/**
 * Finds which paragraph the cursor is in, in the panel or on the page
 * @param path - Path of the words being edited
 * @param panel - The panel's own copy of the words
 * @returns Its place among the paragraphs, or null if the cursor is elsewhere
 */
export const getCursorIndex = (
  path: string,
  panel: Element | null,
): number | null => {
  const node = document.getSelection()?.anchorNode ?? null;
  const parent = node instanceof Element ? node : node?.parentElement;
  const words = parent?.closest<HTMLElement>(".inline-html");
  if (!node || !words) return null;
  if (words.dataset.editPath !== path && !panel?.contains(words)) return null;

  const index = [...words.children].findIndex((child) => child.contains(node));
  return index < 0 ? null : index;
};

/**
 * Adds a picture on its own line
 * @param html - Words so far
 * @param image - Picture to add
 * @param index - Paragraph to put it after, or null for the end
 * @returns Words with the picture
 */
export const addPicture = (
  html: string,
  image: SavedImage,
  index: number | null,
): string => {
  const content = parse(html);
  const paragraph = document.createElement("p");
  const img = document.createElement("img");
  img.setAttribute("src", image.src);
  img.setAttribute("alt", image.alt);
  if (image.width && image.height) {
    img.setAttribute("width", String(image.width));
    img.setAttribute("height", String(image.height));
  }
  paragraph.append(img);

  const before = index === null ? undefined : content.children[index];
  if (!before) content.append(paragraph);
  // An empty line was made for the picture, so use it up
  else if (isEmpty(before)) before.replaceWith(paragraph);
  else before.after(paragraph);
  return toHtml(content);
};

/** Lists the pictures in some words, in order */
export const getPictures = (html: string): { src: string; alt: string }[] =>
  [...parse(html).querySelectorAll("img")].map((img) => ({
    src: img.getAttribute("src") ?? "",
    alt: img.getAttribute("alt") ?? "",
  }));

/** Changes the words that describe one picture */
export const describePicture = (
  html: string,
  index: number,
  alt: string,
): string => {
  const content = parse(html);
  content.querySelectorAll("img")[index]?.setAttribute("alt", alt);
  return toHtml(content);
};

/** Takes out one picture, and its line if nothing else is on it */
export const removePicture = (html: string, index: number): string => {
  const content = parse(html);
  const img = content.querySelectorAll("img")[index];
  const line = img?.parentElement;
  img?.remove();
  if (line && isEmpty(line)) line.remove();
  return toHtml(content);
};
