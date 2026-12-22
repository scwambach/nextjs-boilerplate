"use client";

import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  snippet,
  startCompletion,
  type Completion,
  type CompletionSource,
} from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { sass } from "@codemirror/lang-sass";
import {
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import { linter } from "@codemirror/lint";
import { Annotation, Compartment, EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  hoverTooltip,
  keymap,
  placeholder as showPlaceholder,
  tooltips,
  type KeyBinding,
} from "@codemirror/view";
import { classHighlighter } from "@lezer/highlight";
import { useEffect, useRef } from "react";
import {
  getExplanation,
  getMistakes,
  getSuggestions,
  type Suggestion,
} from "./intellisense";
import { getSiteVariables, stepNumber } from "./logic";
import "./styles.scss";

export interface CodeEditorProps {
  /** Read out loud by screen readers */
  label: string;
  value: string;
  placeholder?: string;
  isInvalid?: boolean;
  onChange: (value: string) => void;
  /** Class names to suggest. Asked each time, since the page changes. */
  getParts: () => string[];
  /** Hands over the editor, to put words in from outside */
  onReady?: (view: EditorView | null) => void;
}

/** Marks a change that came from outside, such as Undo */
const fromOutside = Annotation.define<boolean>();

const toCompletion = ({
  insert,
  isSnippet,
  kind,
  ...suggestion
}: Suggestion): Completion => ({
  ...suggestion,
  type: kind,
  apply: (view, completion, from, to) => {
    if (isSnippet) snippet(insert)(view, completion, from, to);
    else {
      view.dispatch({
        changes: { from, to, insert },
        selection: { anchor: from + insert.length },
        userEvent: "input.complete",
      });
    }
    // A property is no use without a value, so suggest those next
    if (kind === "property") setTimeout(() => startCompletion(view));
  },
});

/** Up and down change the number at the cursor, like in Chrome's inspector */
const numberKeys: KeyBinding[] = [
  ["", 1],
  ["Shift-", 10],
  ["Alt-", 0.1],
].flatMap(([held, size]) =>
  [
    ["ArrowUp", Number(size)],
    ["ArrowDown", -Number(size)],
  ].map(([key, step]) => ({
    key: `${held}${key}`,
    run: (view: EditorView) => {
      const { head } = view.state.selection.main;
      const line = view.state.doc.lineAt(head);
      const change = stepNumber(line.text, head - line.from, Number(step));
      if (!change) return false;
      const from = line.from + change.from;
      view.dispatch({
        changes: { from, to: line.from + change.to, insert: change.insert },
        selection: { anchor: from + change.insert.length },
        userEvent: "input.step",
      });
      return true;
    },
  })),
);

const getAttributes = (label: string, isInvalid: boolean) =>
  EditorView.contentAttributes.of({
    "aria-label": label,
    "aria-invalid": String(isInvalid),
  });

/** A small code editor for SCSS, with suggestions, explanations and colors */
export default function CodeEditor({
  label,
  value,
  placeholder = "",
  isInvalid = false,
  onChange,
  getParts,
  onReady,
}: CodeEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView>(null);
  const attributes = useRef(new Compartment());
  const latest = useRef({
    value,
    label,
    placeholder,
    onChange,
    getParts,
    onReady,
  });

  useEffect(() => {
    latest.current = { value, label, placeholder, onChange, getParts, onReady };
  });

  useEffect(() => {
    const suggest: CompletionSource = (context) => {
      const text = context.state.doc.toString();
      const { from, items } = getSuggestions(text, context.pos, {
        parts: latest.current.getParts(),
        variables: getSiteVariables(document.styleSheets),
      });
      // Wait for a letter, unless a value comes next or you asked
      const isReady =
        context.explicit ||
        from < context.pos ||
        /[\w-]:\s*$/.test(text.slice(0, context.pos));
      if (!isReady || items.length === 0) return null;
      return {
        from,
        options: items.map(toCompletion),
        validFor: /^[@$.]?[\w-]*$/,
      };
    };

    const view = new EditorView({
      parent: ref.current as HTMLDivElement,
      state: EditorState.create({
        doc: latest.current.value,
        extensions: [
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          sass(),
          syntaxHighlighting(classHighlighter),
          EditorView.lineWrapping,
          showPlaceholder(latest.current.placeholder),
          autocompletion({ override: [suggest], icons: false }),
          linter((current) =>
            getMistakes(current.state.doc.toString()).map(
              ({ isError, ...mistake }) => ({
                ...mistake,
                severity: isError ? "error" : "warning",
              }),
            ),
          ),
          hoverTooltip((current, position) => {
            const found = getExplanation(
              current.state.doc.toString(),
              position,
            );
            if (!found) return null;
            return {
              pos: found.from,
              end: found.to,
              create: () => {
                const dom = document.createElement("div");
                dom.className = "code-editor-explanation";
                dom.textContent = found.words;
                return { dom };
              },
            };
          }),
          // The panel scrolls, which would cut off the suggestions
          tooltips({ position: "fixed" }),
          // Tab only takes a suggestion, so it still leaves the box
          keymap.of([
            { key: "Tab", run: acceptCompletion },
            ...numberKeys,
            ...closeBracketsKeymap,
            ...completionKeymap,
            ...historyKeymap,
            ...defaultKeymap,
          ]),
          attributes.current.of(getAttributes(latest.current.label, false)),
          EditorView.updateListener.of((update) => {
            const isOutside = update.transactions.some((transaction) =>
              transaction.annotation(fromOutside),
            );
            if (update.docChanged && !isOutside) {
              latest.current.onChange(update.state.doc.toString());
            }
          }),
        ],
      }),
    });
    viewRef.current = view;
    latest.current.onReady?.(view);

    return () => {
      latest.current.onReady?.(null);
      view.destroy();
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === value) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
      annotations: fromOutside.of(true),
    });
  }, [value]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: attributes.current.reconfigure(getAttributes(label, isInvalid)),
    });
  }, [label, isInvalid]);

  return <div ref={ref} className="code-editor" />;
}
