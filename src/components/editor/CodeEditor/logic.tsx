/**
 * Lists the site's own CSS variables, such as --color-primary
 * @param sheets - The page's style sheets
 * @returns Names and values
 */
export const getSiteVariables = (
  sheets: Iterable<CSSStyleSheet>,
): Record<string, string> => {
  const variables: Record<string, string> = {};
  for (const sheet of sheets) {
    let rules: CSSRule[] = [];
    try {
      rules = [...sheet.cssRules];
    } catch {
      // Browsers hide the rules of sheets from other sites
    }
    for (const rule of rules) {
      const { selectorText, style } = rule as CSSStyleRule;
      if (selectorText !== ":root") continue;
      for (const name of [...style].filter((item) => item.startsWith("--"))) {
        variables[name] = style.getPropertyValue(name).trim();
      }
    }
  }
  return variables;
};

/** A number and its unit, but not the numbers in names, like h2 or #123 */
const NUMBER = /(?<![\w#$.-])(-?(?:\d+\.?\d*|\.\d+))(?:%|[a-z]+)?(?![\w-])/gi;

export interface NumberStep {
  from: number;
  to: number;
  insert: string;
}

/**
 * Makes the number at the cursor bigger or smaller
 * @param line - Line of SCSS
 * @param position - Where the cursor is in the line
 * @param step - How much to add
 * @returns What to replace, or null if the cursor isn't on a number
 */
export const stepNumber = (
  line: string,
  position: number,
  step: number,
): NumberStep | null => {
  for (const match of line.matchAll(NUMBER)) {
    const [whole, number] = match;
    if (position < match.index || position > match.index + whole.length) {
      continue;
    }
    // Keeps 0.1 + 0.2 from turning into 0.30000000000000004
    const places = Math.max(
      ...[number, String(step)].map((text) => text.split(".")[1]?.length ?? 0),
    );
    const next = Number((Number(number) + step).toFixed(places));
    return {
      from: match.index,
      to: match.index + number.length,
      // Adding 0 turns -0 into 0
      insert: String(next + 0),
    };
  }
  return null;
};
