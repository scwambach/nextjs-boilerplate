"use client";

import { CodeIcon } from "@phosphor-icons/react";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { getCssProblem } from "@/components/utility/CustomCss/logic";
import { addRule, getPartNames } from "./logic";
import "./styles.scss";

export interface CssInputProps {
  label: string;
  value: string;
  path: string;
  onChange: (path: string, value: unknown) => void;
}

/** CSS for one block, with a list of the parts it can change */
export default function CssInput({
  label,
  value,
  path,
  onChange,
}: CssInputProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const problemId = useId();
  const [parts, setParts] = useState<string[] | null>(null);
  const problem = getCssProblem(value);

  const toggleParts = () => {
    const page = document.querySelector(".edit-canvas-page");
    setParts(parts ? null : page ? getPartNames(page, path) : []);
  };

  const addPart = (name: string) => {
    const { css, cursor } = addRule(value, name);
    // The box needs its new words before the cursor can go between them
    flushSync(() => onChange(path, css));
    ref.current?.focus();
    ref.current?.setSelectionRange(cursor, cursor);
  };

  return (
    <div className="css-input">
      <label>
        {label}
        <textarea
          ref={ref}
          rows={6}
          value={value}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          placeholder={"padding: 4rem;\n\nh2 {\n  color: tomato;\n}"}
          aria-invalid={problem !== null}
          aria-describedby={problem ? problemId : undefined}
          onChange={(e) => onChange(path, e.target.value || undefined)}
        />
      </label>
      {problem && (
        <p id={problemId} className="css-input-problem">
          {problem} The CSS is off until this is fixed.
        </p>
      )}
      <button
        type="button"
        className="editor-button editor-button-quiet"
        aria-expanded={parts !== null}
        onClick={toggleParts}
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
