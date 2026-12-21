"use client";

import { useId, useState, type ChangeEvent } from "react";
import { SITE_IMAGES, type SavedImage } from "@/content/images";
import { uploadPhoto } from "./logic";
import "./styles.scss";

export interface ImageInputProps {
  label: string;
  value?: SavedImage;
  /** Uploaded pictures, newest first */
  uploads: string[];
  onUpload: (src: string) => void;
  onChange: (value: SavedImage | undefined) => void;
  /** Leave out when a picture is always needed */
  canRemove?: boolean;
}

/** Shows a picture, with a way to swap, upload or describe it */
export default function ImageInput({
  label,
  value,
  uploads,
  onUpload,
  onChange,
  canRemove = true,
}: ImageInputProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");

  const pick = (image: SavedImage) => {
    // The old words described the old picture
    onChange(image.src === value?.src ? value : { ...image, alt: "" });
    setIsOpen(false);
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setMessage("Uploading...");
    try {
      const image = await uploadPhoto(file);
      onUpload(image.src);
      pick(image);
      setMessage("");
    } catch (error) {
      setMessage((error as Error).message);
    }
    input.value = "";
  };

  return (
    <div className="image-input" role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="image-input-label">
        {label}
      </p>
      {value && <img src={value.src} alt="" className="image-input-current" />}
      <div className="button-group">
        <button
          type="button"
          className="editor-button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {value ? "Change picture" : "Choose a picture"}
        </button>
        {value && canRemove && (
          <button
            type="button"
            className="editor-button editor-button-quiet"
            onClick={() => onChange(undefined)}
          >
            Remove
          </button>
        )}
      </div>
      {isOpen && (
        <div className="image-input-library">
          <label className="image-input-upload">
            Upload from this device
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFile}
            />
          </label>
          <ul className="image-input-choices">
            {[
              ...uploads.map((src): SavedImage => ({ src, alt: "" })),
              ...SITE_IMAGES,
            ].map((image) => (
              <li key={image.src}>
                <button
                  type="button"
                  aria-label={`Use ${image.src.split("/").pop()}`}
                  aria-pressed={image.src === value?.src}
                  onClick={(e) => {
                    // Uploads from before don't come with a size, so measure
                    const { naturalWidth, naturalHeight } = e.currentTarget
                      .firstElementChild as HTMLImageElement;
                    pick({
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
      )}
      {message && <p role="status">{message}</p>}
      {value && (
        <label>
          Describe the picture
          <input
            value={value.alt}
            placeholder="For people who can't see it"
            onChange={(e) => onChange({ ...value, alt: e.target.value })}
          />
        </label>
      )}
    </div>
  );
}
