"use client";

import { useId, useState } from "react";
import PicturePicker from "@/components/editor/PicturePicker";
import type { SavedImage } from "@/content/images";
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

  const pick = (image: SavedImage) => {
    // The old words described the old picture
    onChange(image.src === value?.src ? value : { ...image, alt: "" });
    setIsOpen(false);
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
        <PicturePicker
          current={value?.src}
          uploads={uploads}
          onUpload={onUpload}
          onPick={pick}
        />
      )}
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
