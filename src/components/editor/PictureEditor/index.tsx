"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type SyntheticEvent,
} from "react";
import { createPortal } from "react-dom";
import Dialog from "@/components/utility/Dialog";
import type { SavedImage } from "@/content/images";
import { NO_CROP } from "@/utils/picture";
import {
  applyShape,
  dragCrop,
  fitHotspot,
  getPreviewStyles,
  isCropped,
  moveCrop,
  moveHotspot,
  resizeHotspot,
  START_HOTSPOT,
  type Shape,
  type Side,
} from "./logic";
import "./styles.scss";

const HANDLES: { label: string; sides: Side[] }[] = [
  { label: "top left corner", sides: ["top", "left"] },
  { label: "top side", sides: ["top"] },
  { label: "top right corner", sides: ["top", "right"] },
  { label: "right side", sides: ["right"] },
  { label: "bottom right corner", sides: ["bottom", "right"] },
  { label: "bottom side", sides: ["bottom"] },
  { label: "bottom left corner", sides: ["bottom", "left"] },
  { label: "left side", sides: ["left"] },
];

const PREVIEWS = [
  { label: "Wide", ratio: 16 / 9 },
  { label: "Square", ratio: 1 },
  { label: "Tall", ratio: 3 / 4 },
  { label: "Banner", ratio: 3 },
];

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

interface DragButtonProps {
  label: string;
  className: string;
  style?: CSSProperties;
  shape: Shape;
  /** Works out the new shape from where the drag started and how far it went */
  getShape: (start: Shape, dx: number, dy: number) => Shape;
  onChange: (shape: Shape) => void;
}

/** Something to drag, or to nudge with the arrow keys */
function DragButton({
  label,
  className,
  style,
  shape,
  getShape,
  onChange,
}: DragButtonProps) {
  const drag = useRef<{ x: number; y: number; start: Shape } | null>(null);
  const stop = () => {
    drag.current = null;
  };

  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-label={label}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, start: shape };
      }}
      onPointerMove={(e) => {
        const box = e.currentTarget
          .closest(".picture-editor-stage")
          ?.getBoundingClientRect();
        if (!drag.current || !box) return;
        const { x, y, start } = drag.current;
        onChange(
          getShape(
            start,
            (e.clientX - x) / box.width,
            (e.clientY - y) / box.height,
          ),
        );
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        const arrow = ARROWS[e.key];
        if (!arrow) return;
        e.preventDefault();
        const step = e.shiftKey ? 0.1 : 0.01;
        onChange(getShape(shape, arrow[0] * step, arrow[1] * step));
      }}
    />
  );
}

export interface PictureEditorProps {
  image: SavedImage;
  /** Leave out the hotspot where the whole picture always shows */
  hasHotspot?: boolean;
  onSave: (image: SavedImage) => void;
  onClose: () => void;
}

/** Crops a picture and picks the part that must stay in view */
export default function PictureEditor({
  image,
  hasHotspot = true,
  onSave,
  onClose,
}: PictureEditorProps) {
  const src = image.original ?? image.src;
  const pictureRef = useRef<HTMLImageElement>(null);
  const [ratio, setRatio] = useState(0);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [shape, setShape] = useState<Shape>({
    crop: image.crop ?? NO_CROP,
    hotspot: image.hotspot,
  });
  const { crop } = shape;
  const hotspot = fitHotspot(shape.hotspot ?? START_HOTSPOT, crop);

  const update = (next: Shape) =>
    setShape({
      crop: next.crop,
      hotspot: next.hotspot && fitHotspot(next.hotspot, next.crop),
    });

  const measure = ({ currentTarget }: SyntheticEvent<HTMLImageElement>) =>
    setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight);

  const save = async () => {
    if (!pictureRef.current) return;
    setIsSaving(true);
    setMessage("");
    try {
      onSave(await applyShape(image, pictureRef.current, shape));
      onClose();
    } catch (error) {
      setMessage((error as Error).message);
      setIsSaving(false);
    }
  };

  const cropBox = {
    top: `${crop.top * 100}%`,
    right: `${crop.right * 100}%`,
    bottom: `${crop.bottom * 100}%`,
    left: `${crop.left * 100}%`,
  };

  return createPortal(
    <Dialog
      isOpen
      onClose={onClose}
      title={hasHotspot ? "Crop and hotspot" : "Crop"}
      size="large"
      actions={
        <div className="button-group">
          <button
            type="button"
            className="editor-button editor-button-quiet"
            disabled={isSaving || (!isCropped(crop) && !shape.hotspot)}
            onClick={() => setShape({ crop: NO_CROP })}
          >
            Reset
          </button>
          <button
            type="button"
            className="editor-button editor-button-quiet"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="editor-button"
            disabled={isSaving || !ratio}
            onClick={save}
          >
            {isSaving ? "Saving..." : "Done"}
          </button>
        </div>
      }
    >
      <div className="picture-editor">
        <p>
          Drag the square handles to crop.
          {hasHotspot &&
            " Move the circle over the part that must always show, and drag its dot to resize it."}
          {/\.gif$/.test(src) && " A cropped GIF stops moving."}
        </p>
        {message && <p role="alert">{message}</p>}
        <div className="picture-editor-stage">
          <img
            ref={pictureRef}
            src={src}
            alt=""
            draggable={false}
            className="picture-editor-photo"
            onLoad={measure}
            onError={() => setMessage("That picture couldn't be loaded.")}
          />
          {ratio > 0 && (
            <>
              <div className="picture-editor-shade">
                <DragButton
                  label="Move the crop"
                  className="picture-editor-crop"
                  style={cropBox}
                  shape={shape}
                  onChange={update}
                  getShape={(start, dx, dy) => ({
                    ...start,
                    crop: moveCrop(start.crop, dx, dy),
                  })}
                />
              </div>
              {hasHotspot && (
                <div
                  className="picture-editor-hotspot"
                  style={{
                    left: `${(hotspot.x - hotspot.width / 2) * 100}%`,
                    top: `${(hotspot.y - hotspot.height / 2) * 100}%`,
                    width: `${hotspot.width * 100}%`,
                    height: `${hotspot.height * 100}%`,
                  }}
                >
                  <DragButton
                    label="Move the hotspot"
                    className="picture-editor-hotspot-area"
                    shape={{ crop, hotspot }}
                    onChange={update}
                    getShape={(start, dx, dy) => ({
                      ...start,
                      hotspot: moveHotspot(start.hotspot, dx, dy),
                    })}
                  />
                  <DragButton
                    label="Resize the hotspot"
                    className="picture-editor-hotspot-size"
                    shape={{ crop, hotspot }}
                    onChange={update}
                    getShape={(start, dx, dy) => ({
                      ...start,
                      hotspot: resizeHotspot(start.hotspot, dx, dy),
                    })}
                  />
                </div>
              )}
              <div className="picture-editor-handles" style={cropBox}>
                {HANDLES.map(({ label, sides }) => (
                  <DragButton
                    key={label}
                    label={`Crop the ${label}`}
                    className={`picture-editor-handle ${sides
                      .map((side) => `picture-editor-handle-${side}`)
                      .join(" ")}`}
                    shape={shape}
                    onChange={update}
                    getShape={(start, dx, dy) => ({
                      ...start,
                      crop: dragCrop(start.crop, sides, dx, dy),
                    })}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        {hasHotspot && ratio > 0 && (
          <ul className="picture-editor-previews" aria-label="Previews">
            {PREVIEWS.map((preview) => {
              const styles = getPreviewStyles(shape, ratio, preview.ratio);
              return (
                <li key={preview.label}>
                  <div
                    className="picture-editor-preview"
                    style={{ aspectRatio: preview.ratio }}
                  >
                    <div style={styles.part}>
                      <img src={src} alt="" style={styles.picture} />
                    </div>
                  </div>
                  {preview.label}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Dialog>,
    document.body,
  );
}
