import "server-only";
import { randomBytes } from "node:crypto";
import { getContentStore } from "./store";

const PREFIX = "photos/";
const CROP_MARK = "-crop.";

/** Netlify can't take much more than this, so the editor shrinks big ones */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

/**
 * Checks a picture type
 * @param type - Type such as "image/png"
 * @returns True if it can be uploaded
 */
export const isPhotoType = (type: string): boolean =>
  Object.hasOwn(EXTENSIONS, type);

const getUrl = (name: string) => `/api/photos/${name}`;

/**
 * Lists uploaded pictures
 * @returns Addresses, newest first
 */
export const listPhotos = async (): Promise<string[]> =>
  (await getContentStore().list(PREFIX))
    // Cropped copies belong to one place, so they aren't offered elsewhere
    .filter((key) => !key.includes(CROP_MARK))
    .map((key) => getUrl(key.slice(PREFIX.length)))
    .reverse();

/**
 * Saves an uploaded picture
 * @param data - Picture
 * @param type - Type such as "image/png"
 * @param isCrop - Marks a cropped copy, which is left out of the picture list
 * @returns Its address
 */
export const savePhoto = async (
  data: ArrayBuffer,
  type: string,
  isCrop = false,
): Promise<string> => {
  // Starts with the time, so names sort by age
  const name = `${Date.now()}-${randomBytes(4).toString("hex")}${isCrop ? CROP_MARK : "."}${EXTENSIONS[type]}`;
  await getContentStore().setFile(`${PREFIX}${name}`, data);
  return getUrl(name);
};

/**
 * Gets an uploaded picture
 * @param name - File name
 * @returns Picture and its type, or null if there isn't one
 */
export const getPhoto = async (
  name: string,
): Promise<{ data: ArrayBuffer; type: string } | null> => {
  const extension = /^\d+-[a-f0-9]{8}(?:-crop)?\.(png|jpg|webp|gif)$/.exec(
    name,
  )?.[1];
  const type = Object.keys(EXTENSIONS).find(
    (key) => EXTENSIONS[key] === extension,
  );
  if (!type) return null;

  const data = await getContentStore().getFile(`${PREFIX}${name}`);
  return data && { data, type };
};
