"use client";

import {
  LinkIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  TextBIcon,
  TextHIcon,
  TextItalicIcon,
  TextTIcon,
} from "@phosphor-icons/react";
import { InlineHtml } from "@/components/editor/InlineEditors";
import { addLink, format } from "./logic";
import "./styles.scss";

const TOOLS = [
  { label: "Bold", Icon: TextBIcon, run: () => format("bold") },
  { label: "Italic", Icon: TextItalicIcon, run: () => format("italic") },
  { label: "Link", Icon: LinkIcon, run: addLink },
  { label: "Heading", Icon: TextHIcon, run: () => format("formatBlock", "h2") },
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
  onChange: (path: string, value: string) => void;
}

/** Formatting buttons and a box. The buttons work on the page's words too. */
export default function RichInput({
  label,
  path,
  value,
  onChange,
}: RichInputProps) {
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
      </div>
      <div className="rich-input-box">
        <InlineHtml path={path} value={value} onChange={onChange} isInPanel />
      </div>
    </div>
  );
}
