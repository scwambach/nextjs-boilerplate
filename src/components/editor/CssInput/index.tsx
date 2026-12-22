"use client";

import type { EditorView } from "@codemirror/view";
import { CodeIcon } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { useCompiledCss } from "@/components/editor/useCompiledCss";
import { addRule, getPartNames } from "./logic";
import "./styles.scss";

// It is big, so it only loads once someone opens a block
const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), {
  ssr: false,
  loading: () => <p className="css-input-note">Loading...</p>,
});

export interface CssInputProps {
  label: string;
  value: string;
  path: string;
  onChange: (path: string, value: unknown) => void;
}

/** SCSS for one block, with a list of the parts it can change */
export default function CssInput({
  label,
  value,
  path,
  onChange,
}: CssInputProps) {
  const viewRef = useRef<EditorView>(null);
  const [parts, setParts] = useState<string[] | null>(null);
  const { problem } = useCompiledCss(value);

  const getParts = useCallback(() => {
    const page = document.querySelector(".edit-canvas-page");
    return page ? getPartNames(page, path) : [];
  }, [path]);

  const addPart = (name: string) => {
    const view = viewRef.current;
    if (!view) return;
    const { css, cursor } = addRule(view.state.doc.toString(), name);
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: css },
      selection: { anchor: cursor },
      scrollIntoView: true,
    });
    view.focus();
  };

  return (
    <div className="css-input">
      <p className="css-input-label">{label}</p>
      <CodeEditor
        label={label}
        value={value}
        placeholder={"padding: 4rem;\n\nh2 {\n  color: tomato;\n}"}
        isInvalid={problem !== undefined}
        onChange={(css) => onChange(path, css || undefined)}
        getParts={getParts}
        onReady={(view) => {
          viewRef.current = view;
        }}
      />
      {problem && (
        <p role="status" className="css-input-problem">
          {problem} Fix this before you publish, or this SCSS won&apos;t show.
        </p>
      )}
      <button
        type="button"
        className="editor-button editor-button-quiet"
        aria-expanded={parts !== null}
        onClick={() => setParts(parts ? null : getParts())}
      >
        <CodeIcon size={16} weight="bold" aria-hidden="true" />
        Parts you can style
      </button>
      {parts &&
        (parts.length > 0 ? (
          <ul className="css-input-parts" aria-label="Parts you can style">
            {parts.map((name) => (
              <li key={name}>
                <button type="button" onClick={() => addPart(name)}>
                  .{name}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="css-input-note">
            Switch to Page at the top to see the parts.
          </p>
        ))}
    </div>
  );
}
