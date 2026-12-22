"use client";

import { useRef, useState } from "react";
import {
  ImageIcon,
  LinkIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  TextBIcon,
  TextHThreeIcon,
  TextHTwoIcon,
  TextItalicIcon,
  TextTIcon,
} from "@phosphor-icons/react";
import { InlineHtml } from "@/components/editor/InlineEditors";
import PictureEditor from "@/components/editor/PictureEditor";
import PicturePicker from "@/components/editor/PicturePicker";
import { addLink, format } from "./logic";
import {
  addPicture,
  cropPicture,
  describePicture,
  getCursorIndex,
  getPictures,
  removePicture,
} from "./pictures";
import "./styles.scss";

const TOOLS = [
  { label: "Bold", Icon: TextBIcon, run: () => format("bold") },
  { label: "Italic", Icon: TextItalicIcon, run: () => format("italic") },
  { label: "Link", Icon: LinkIcon, run: addLink },
  {
    label: "Heading (H2)",
    Icon: TextHTwoIcon,
    run: () => format("formatBlock", "h2"),
  },
  {
    label: "Smaller heading (H3)",
    Icon: TextHThreeIcon,
    run: () => format("formatBlock", "h3"),
  },
  {
    label: "Normal text",
    Icon: TextTIcon,
    run: () => format("formatBlock", "p"),
  },
  {
    label: "Bullet list",
    Icon: ListBulletsIcon,
    run: () => format("insertUnorderedList"),
  },
  {
    label: "Numbered list",
    Icon: ListNumbersIcon,
    run: () => format("insertOrderedList"),
  },
];

export interface RichInputProps {
  label: string;
  path: string;
  value: string;
  /** Uploaded pictures, newest first */
  uploads: string[];
  onUpload: (src: string) => void;
  onChange: (path: string, value: string) => void;
}

/** Formatting buttons and a box. The buttons work on the page's words too. */
export default function RichInput({
  label,
  path,
  value,
  uploads,
  onUpload,
  onChange,
}: RichInputProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  // Choosing a picture moves the cursor, so remember where it was
  const cursorIndex = useRef<number | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [croppingIndex, setCroppingIndex] = useState<number | null>(null);
  const pictures = getPictures(value);
  const cropping = croppingIndex === null ? undefined : pictures[croppingIndex];

  return (
    <div className="rich-input" role="group" aria-label={label}>
      <p className="rich-input-label">{label}</p>
      <div className="rich-input-tools" role="toolbar" aria-label="Formatting">
        {TOOLS.map(({ label: name, Icon, run }) => (
          <button
            key={name}
            type="button"
            className="editor-icon-button"
            aria-label={name}
            title={name}
            // Keeps the chosen words selected
            onMouseDown={(e) => e.preventDefault()}
            onClick={run}
          >
            <Icon size={18} weight="bold" />
          </button>
        ))}
        <button
          type="button"
          className="editor-icon-button"
          aria-label="Picture"
          title="Picture"
          aria-expanded={isPicking}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            cursorIndex.current = getCursorIndex(path, boxRef.current);
            // Words with the cursor in them never redraw, which would hide the
            // new picture and then save over it
            document.querySelector<HTMLElement>(".inline-html:focus")?.blur();
            setIsPicking(!isPicking);
          }}
        >
          <ImageIcon size={18} weight="bold" />
        </button>
      </div>
      {isPicking && (
        <PicturePicker
          uploads={uploads}
          onUpload={onUpload}
          onPick={(image) => {
            onChange(path, addPicture(value, image, cursorIndex.current));
            setIsPicking(false);
          }}
        />
      )}
      <div ref={boxRef} className="rich-input-box">
        <InlineHtml path={path} value={value} onChange={onChange} isInPanel />
      </div>
      {cropping && croppingIndex !== null && (
        <PictureEditor
          image={cropping}
          hasHotspot={false}
          onSave={(image) =>
            onChange(path, cropPicture(value, croppingIndex, image))
          }
          onClose={() => setCroppingIndex(null)}
        />
      )}
      {pictures.length > 0 && (
        <ul className="rich-input-pictures">
          {pictures.map(({ src, alt }, index) => (
            <li key={index}>
              <img src={src} alt="" />
              <label>
                Describe the picture
                <input
                  value={alt}
                  placeholder="For people who can't see it"
                  onChange={(e) =>
                    onChange(
                      path,
                      describePicture(value, index, e.target.value),
                    )
                  }
                />
              </label>
              <div className="button-group">
                {" "}
                <button
                  type="button"
                  className="editor-button"
                  aria-haspopup="dialog"
                  onClick={() => setCroppingIndex(index)}
                >
                  Crop
                </button>
                <button
                  type="button"
                  className="editor-button editor-button-quiet"
                  onClick={() => onChange(path, removePicture(value, index))}
                >
                  Remove
                </button>
              </div>{" "}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
