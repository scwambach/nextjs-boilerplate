"use client";

import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { cleanHtml } from "@/content/html";
import { insertSpaceInButton } from "./logic";
import "./styles.scss";

export interface InlineEditorProps {
  path: string;
  value: string;
  onChange: (path: string, value: string) => void;
}

/**
 * Words you type over right on the page. The page keeps its own copy while
 * you type, so the cursor never jumps.
 */
export function InlineText({ path, value, onChange }: InlineEditorProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || element === document.activeElement) return;
    if (element.textContent !== value) element.textContent = value;
  });

  const read = () => (ref.current?.textContent ?? "").replace(/\s+/g, " ");

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    // Keeps arrow keys from switching tabs or slides while typing
    e.stopPropagation();
    insertSpaceInButton(e);
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault();
      ref.current?.blur();
    }
  };

  return (
    <span
      ref={ref}
      className="inline-text"
      data-edit-path={path}
      data-edit-kind="text"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label="Words"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onKeyUp={(e) => e.stopPropagation()}
      onInput={() => {
        // An emptied field leaves the page, so wait until you are done typing
        if (read().trim()) onChange(path, read());
      }}
      onBlur={() => {
        const text = read().trim();
        if (text !== value) onChange(path, text);
      }}
    />
  );
}

/** Formatted words you type over, with bold, links and lists */
export function InlineHtml({
  path,
  value,
  onChange,
  isInPanel = false,
}: InlineEditorProps & { isInPanel?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || element === document.activeElement) return;
    if (element.innerHTML !== value) element.innerHTML = value;
  });

  const save = () => {
    const html = cleanHtml(ref.current?.innerHTML ?? "");
    if (html !== value) onChange(path, html);
  };

  return (
    <div
      ref={ref}
      className="editable-html inline-html"
      {...(!isInPanel && { "data-edit-path": path, "data-edit-kind": "html" })}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      aria-label="Formatted words"
      tabIndex={0}
      onFocus={() =>
        document.execCommand?.("defaultParagraphSeparator", false, "p")
      }
      onKeyDown={(e) => e.stopPropagation()}
      onPaste={(e) => {
        // Keeps simple formatting and drops the other page's styles
        e.preventDefault();
        const html = e.clipboardData.getData("text/html");
        if (html) document.execCommand("insertHTML", false, cleanHtml(html));
        else {
          const text = e.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, text);
        }
      }}
      onInput={save}
      onBlur={save}
    />
  );
}
