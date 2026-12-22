import {
  CompletionItemKind,
  getSCSSLanguageService,
  InsertTextFormat,
  MarkupKind,
  TextDocument,
  type MarkupContent,
  type TextEdit,
} from "vscode-css-languageservice";

/** The engine VS Code uses for CSS and SCSS */
const service = getSCSSLanguageService({
  clientCapabilities: {
    textDocument: {
      completion: {
        completionItem: { documentationFormat: [MarkupKind.PlainText] },
      },
      hover: { contentFormat: [MarkupKind.PlainText] },
    },
  },
});

/** Lines on their own belong to the block, so put them inside one */
const START = ".block {\n";

const read = (text: string) => {
  const document = TextDocument.create(
    "block.scss",
    "scss",
    1,
    `${START}${text}\n}`,
  );
  return { document, sheet: service.parseStylesheet(document) };
};

const toWords = (documentation?: string | MarkupContent): string =>
  (typeof documentation === "string"
    ? documentation
    : (documentation?.value ?? "")
  )
    // Links can't be clicked in the little box
    .replace(/\s*MDN Reference: \S+/, "")
    .trim();

/** Common words first, then sizes like 0px, then names like -webkit-box */
const getBoost = (label: string): number => {
  if (/^-\w/.test(label)) return -50;
  return /^\d/.test(label) ? -30 : 0;
};

/** Names that only this site has */
export interface SiteNames {
  /** Class names in the block, without the dot */
  parts: string[];
  /** Colors and sizes, such as --color-primary, and their values */
  variables: Record<string, string>;
}

export interface Suggestion {
  label: string;
  /** Small words after the label */
  detail?: string;
  /** Longer explanation */
  info?: string;
  kind: "property" | "value" | "function" | "variable" | "class" | "keyword";
  insert: string;
  /** "insert" has ${} spots to fill in */
  isSnippet: boolean;
  /** Bigger shows higher */
  boost: number;
}

export interface Suggestions {
  /** Where the word being typed starts */
  from: number;
  items: Suggestion[];
}

const KINDS: Partial<Record<CompletionItemKind, Suggestion["kind"]>> = {
  [CompletionItemKind.Property]: "property",
  [CompletionItemKind.Function]: "function",
  [CompletionItemKind.Variable]: "variable",
  [CompletionItemKind.Keyword]: "keyword",
  [CompletionItemKind.Class]: "class",
};

/** VS Code writes $1 and \$ where CodeMirror writes ${} and $ */
const toTemplate = (text: string): string =>
  text
    .replace(/\\\$/g, "\u0000")
    .replace(/\$\{(\d+)\|([^,|]*)[^}]*\}/g, "${$1:$2}")
    .replace(/\$\d+/g, "${}")
    .replaceAll("\u0000", "$");

const simple = (
  label: string,
  kind: Suggestion["kind"],
  extra: Partial<Suggestion> = {},
): Suggestion => ({
  label,
  kind,
  insert: label,
  isSnippet: false,
  boost: 0,
  ...extra,
});

/**
 * Suggests what could come next
 * @param text - SCSS so far
 * @param position - Where the cursor is
 * @param names - Names from this site
 * @returns Suggestions that fit this spot
 */
export const getSuggestions = (
  text: string,
  position: number,
  { parts, variables }: SiteNames,
): Suggestions => {
  const before = text.slice(0, position);
  const word = /(--|[@$.])?[\w-]*$/.exec(before)?.[0] ?? "";
  const from = position - word.length;
  const isValue = /(^|[;{}\s])[\w$-]+:[^;{}]*$/.test(before);

  if (word.startsWith("--")) {
    const isInVar = /var\(\s*$/.test(before.slice(0, from));
    return {
      from,
      items: Object.entries(variables).map(([name, value]) =>
        simple(name, "variable", {
          detail: value,
          insert: isInVar || !isValue ? name : `var(${name})`,
        }),
      ),
    };
  }
  if (word.startsWith(".") && !isValue) {
    return { from, items: parts.map((name) => simple(`.${name}`, "class")) };
  }

  const { document, sheet } = read(text);
  const { items } = service.doComplete(
    document,
    document.positionAt(position + START.length),
    sheet,
  );
  // At the start of a line these are easy to miss, so list them too
  const extra =
    isValue || word !== ""
      ? []
      : parts.map((name) => simple(`.${name}`, "class", { boost: -20 }));

  return {
    from,
    items: [
      ...items
        // Only what starts where the word does fits in the list
        .filter(({ label, textEdit }) => {
          if (/^[@$]/.test(word)) return label.startsWith(word[0]);
          if (!textEdit) return word === "";
          const { start } = (textEdit as TextEdit).range;
          return document.offsetAt(start) - START.length === from;
        })
        .map((item): Suggestion => {
          const insert =
            item.textEdit?.newText ?? item.insertText ?? item.label;
          const isSnippet = item.insertTextFormat === InsertTextFormat.Snippet;
          return {
            label: item.label,
            detail: item.detail,
            info: toWords(item.documentation) || undefined,
            kind: (item.kind && KINDS[item.kind]) || "value",
            insert: isSnippet ? toTemplate(insert) : insert,
            isSnippet,
            boost: item.sortText === " " ? 20 : getBoost(item.label),
          };
        }),
      ...extra,
    ],
  };
};

export interface Range {
  from: number;
  to: number;
}

/**
 * Explains the word under the mouse
 * @param text - SCSS
 * @param position - Where the mouse is
 * @returns Explanation and the word it is about, or null
 */
export const getExplanation = (
  text: string,
  position: number,
): (Range & { words: string }) | null => {
  const { document, sheet } = read(text);
  const hover = service.doHover(
    document,
    document.positionAt(position + START.length),
    sheet,
  );
  // Selectors get a sample of HTML instead of words, which helps nobody here
  if (!hover?.range || Array.isArray(hover.contents)) return null;
  const words = toWords(hover.contents as MarkupContent);
  if (!words) return null;
  return {
    from: Math.max(0, document.offsetAt(hover.range.start) - START.length),
    to: Math.min(
      text.length,
      document.offsetAt(hover.range.end) - START.length,
    ),
    words,
  };
};

/**
 * Finds typing mistakes, like a property that doesn't exist
 * @param text - SCSS
 * @returns Mistakes and where they are
 */
export const getMistakes = (
  text: string,
): (Range & { message: string; isError: boolean })[] => {
  const { document, sheet } = read(text);
  return service
    .doValidation(document, sheet, {
      validate: true,
      lint: { emptyRules: "ignore" },
    })
    .map(({ range, message, severity }) => {
      const limit = (offset: number) =>
        Math.min(text.length, Math.max(0, offset - START.length));
      return {
        from: limit(document.offsetAt(range.start)),
        to: limit(document.offsetAt(range.end)),
        message,
        isError: severity === 1,
      };
    })
    .filter(({ from, to }) => {
      // Sass modules are moved to the top for you
      const line = text.slice(text.lastIndexOf("\n", from - 1) + 1, to);
      return !/^\s*@use\b/.test(line);
    });
};
