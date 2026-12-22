/** Tags that may be saved, and the tag each one is saved as */
const TAGS: Record<string, string> = {
  p: "p",
  div: "p",
  br: "br",
  img: "img",
  strong: "strong",
  b: "strong",
  em: "em",
  i: "em",
  u: "u",
  a: "a",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  ul: "ul",
  ol: "ol",
  li: "li",
  blockquote: "blockquote",
};

/** Tags whose insides are thrown away too */
const HIDDEN =
  /<(script|style|template|noscript|title|textarea|iframe|svg|math)\b[\s\S]*?(?:<\/\1\s*>|$)/gi;

const TOKENS =
  /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+|</gi;

/**
 * Checks a link. Only web, email, phone and same-site addresses are kept, so
 * nothing that runs code gets through.
 * @param value - Address someone typed
 * @returns A safe address, or "" if it is not allowed
 */
export const cleanUrl = (value: unknown): string => {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) return url.slice(0, 2000);
  // "example.com/page" is a web address missing its start
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(url))
    return `https://${url}`;
  return "";
};

const escapeText = (text: string): string =>
  text
    .replace(/&(?!(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);)/gi, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** Only pictures kept on this site, so a page never breaks over someone else's */
export const isSitePicture = (src: unknown): src is string =>
  typeof src === "string" && /^\/(?!\/)[\w./%-]+$/.test(src);

const getAttribute = (attributes: string, name: string): string => {
  const match = new RegExp(
    `\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`,
    "i",
  ).exec(attributes);
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
};

const escapeAttribute = (value: string): string =>
  escapeText(value).replace(/"/g, "&quot;");

/** Remembers how a picture was cropped, so it can be cropped again */
const cropAttributes = (attributes: string): string => {
  const original = getAttribute(attributes, "data-original");
  const crop = getAttribute(attributes, "data-crop");
  return isSitePicture(original) &&
    /^[01](\.\d+)?( [01](\.\d+)?){3}$/.test(crop)
    ? ` data-original="${original}" data-crop="${crop}"`
    : "";
};

const imageTag = (attributes: string): string => {
  const src = getAttribute(attributes, "src");
  if (!isSitePicture(src)) return "";
  const alt = escapeAttribute(getAttribute(attributes, "alt"));
  const [width, height] = ["width", "height"].map((name) =>
    getAttribute(attributes, name),
  );
  const isMeasured = [width, height].every((size) => /^\d{1,5}$/.test(size));
  return `<img src="${src}" alt="${alt}"${isMeasured ? ` width="${width}" height="${height}"` : ""}${cropAttributes(attributes)} loading="lazy">`;
};

const openTag = (tag: string, attributes: string): string => {
  if (tag !== "a") return `<${tag}>`;
  const href = escapeAttribute(cleanUrl(getAttribute(attributes, "href")));
  const isExternal = /^https?:/i.test(href);
  return `<a href="${href}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""}>`;
};

/**
 * Rebuilds HTML from scratch using only simple writing tags. Everything else,
 * including styles, scripts and event attributes, is left out.
 * @param html - HTML from the editor
 * @returns Safe HTML
 */
export const cleanHtml = (html: string): string => {
  const open: string[] = [];
  let result = "";

  for (const token of html.replace(HIDDEN, "").matchAll(TOKENS)) {
    const [match, slash, name, attributes] = token;

    if (!name) {
      if (!match.startsWith("<!--")) result += escapeText(match);
      continue;
    }

    const tag = TAGS[name.toLowerCase()];
    if (!tag) continue;

    if (tag === "br") {
      result += "<br>";
    } else if (tag === "img") {
      if (!slash) result += imageTag(attributes);
    } else if (!slash) {
      result += openTag(tag, attributes);
      open.push(tag);
    } else if (open.includes(tag)) {
      // Close anything left open inside it first
      while (open.length > 0) {
        const last = open.pop();
        result += `</${last}>`;
        if (last === tag) break;
      }
    }
  }

  return (
    result +
    open
      .reverse()
      .map((tag) => `</${tag}>`)
      .join("")
  );
};

/**
 * Gets the plain words out of HTML, for labels
 * @param html - HTML
 * @returns Text
 */
export const getPlainText = (html: string): string =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
