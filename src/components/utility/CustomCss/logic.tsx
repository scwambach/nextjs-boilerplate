const PAIRS: Record<string, string> = { "{": "}", "(": ")", "[": "]" };

/**
 * Looks for mistakes that would let CSS leak out of its block, like a missing
 * bracket. Smaller mistakes are safe, because browsers skip those lines.
 * @param css - CSS that was typed
 * @returns What is wrong in plain words, or null if it is safe to use
 */
export const getCssProblem = (css: string): string | null => {
  if (/<\/|<!--/.test(css)) return "This has HTML in it. Only use CSS here.";
  if (/@import/i.test(css)) return "@import doesn't work here.";

  // Taking these out first keeps the brackets inside them from counting
  const plain = css
    .replace(/\\[^]/g, "")
    .replace(/\/\*[^]*?\*\/|"[^"\n]*"|'[^'\n]*'/g, " ");
  if (plain.includes("/*")) return "A comment is missing its */ at the end.";
  if (/["']/.test(plain)) return "A quote mark is missing its partner.";

  const open: string[] = [];
  for (const letter of plain) {
    if (letter in PAIRS) open.push(PAIRS[letter]);
    else if ("})]".includes(letter) && open.pop() !== letter) {
      return `There is an extra ${letter}`;
    }
  }
  return open.length > 0 ? `A ${open.at(-1)} is missing.` : null;
};

/**
 * Keeps CSS to one block. Lines on their own style the block itself, and
 * rules like "h2 { ... }" style what is inside it.
 * @param id - Id of the block, with only letters, numbers, - and _
 * @param css - CSS that was typed
 * @returns CSS for the page, or null if there is nothing safe to use
 */
export const getScopedCss = (id: string, css?: string): string | null => {
  if (!css?.trim() || getCssProblem(css)) return null;
  // The #_ matches nothing. It makes these rules win over the site's own.
  const scope = `:is([data-custom-css="${id}"], #_)`;
  // Edit mode puts an extra element around some parts
  return `${scope} > :not(.editable-mark), ${scope} > .editable-mark > * {\n${css}\n}`;
};
