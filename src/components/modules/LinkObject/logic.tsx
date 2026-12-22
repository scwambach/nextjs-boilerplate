export type LinkType = "internal" | "external" | "plain";

/**
 * Works out how a link should open
 * @param href - Link address
 * @returns "internal" for site pages, "external" for other websites, and
 * "plain" for in-page, email and phone links
 */
export const getLinkType = (href: string): LinkType => {
  if (/^(https?:)?\/\//i.test(href)) return "external";
  if (href.startsWith("/")) return "internal";
  return "plain";
};
