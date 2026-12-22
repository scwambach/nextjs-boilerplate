import type { SavedImage } from "@/content/images";

const MAX_SIDE = 2400;
export const MAX_BYTES = 4.5 * 1024 * 1024;

interface Photo {
  blob: Blob;
  width: number;
  height: number;
}

/**
 * Makes big photos smaller before uploading, since hosts limit upload size
 * @param file - Photo from this device
 * @returns Photo and its size
 */
export const shrinkPhoto = async (file: File): Promise<Photo> => {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("That file isn't a picture we can read.");

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  if (scale === 1 && file.size <= MAX_BYTES) {
    bitmap.close();
    return { blob: file, width, height };
  }
  if (file.type === "image/gif") {
    throw new Error("That GIF is too big. Keep it under 4.5 MB.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // PNG and WebP may have see-through parts, which JPG would fill in
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.9),
  );
  if (!blob || blob.size > MAX_BYTES) {
    throw new Error("That picture is too big. Try a smaller one.");
  }
  return { blob, width, height };
};

/**
 * Saves a picture on the site
 * @param blob - Picture
 * @param isCrop - Marks a cropped copy, which is left out of the picture list
 * @returns Its address
 */
export const sendPhoto = async (
  blob: Blob,
  isCrop = false,
): Promise<string> => {
  const response = await fetch(`/api/edit/photos${isCrop ? "?crop" : ""}`, {
    method: "PUT",
    headers: { "Content-Type": blob.type },
    body: blob,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? "Couldn't upload it.");
  return data.url;
};

/**
 * Uploads a photo
 * @param file - Photo from this device
 * @returns Picture to use on the page
 */
export const uploadPhoto = async (file: File): Promise<SavedImage> => {
  const { blob, width, height } = await shrinkPhoto(file);
  return { src: await sendPhoto(blob), alt: "", width, height };
};
