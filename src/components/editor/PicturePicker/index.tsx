"use client";

import { useState, type ChangeEvent } from "react";
import { SITE_IMAGES, type SavedImage } from "@/content/images";
import { uploadPhoto } from "./logic";
import "./styles.scss";

export interface PicturePickerProps {
  /** Address of the picture in use */
  current?: string;
  /** Uploaded pictures, newest first */
  uploads: string[];
  onUpload: (src: string) => void;
  onPick: (image: SavedImage) => void;
}

/** Every picture on the site, and a way to upload another */
export default function PicturePicker({
  current,
  uploads,
  onUpload,
  onPick,
}: PicturePickerProps) {
  const [message, setMessage] = useState("");

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setMessage("Uploading...");
    try {
      const image = await uploadPhoto(file);
      onUpload(image.src);
      onPick(image);
      setMessage("");
    } catch (error) {
      setMessage((error as Error).message);
    }
    input.value = "";
  };

  return (
    <div className="picture-picker">
      <label>
        Upload from this device
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFile}
        />
      </label>
      {message && <p role="status">{message}</p>}
      <ul className="picture-picker-choices">
        {[
          ...uploads.map((src): SavedImage => ({ src, alt: "" })),
          ...SITE_IMAGES,
        ].map((image) => (
          <li key={image.src}>
            <button
              type="button"
              aria-label={`Use ${image.src.split("/").pop()}`}
              aria-pressed={image.src === current}
              onClick={(e) => {
                // Uploads from before don't come with a size, so measure
                const { naturalWidth, naturalHeight } = e.currentTarget
                  .firstElementChild as HTMLImageElement;
                onPick({
                  ...image,
                  width: image.width ?? naturalWidth,
                  height: image.height ?? naturalHeight,
                });
              }}
            >
              <img src={image.src} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
