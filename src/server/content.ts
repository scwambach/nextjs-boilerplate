import "server-only";
import { cache } from "react";
import { DEFAULT_CONTENT } from "@/content/defaults";
import type { AuthorEntry, SiteContent } from "@/content/types";
import { getContentStore } from "./store";

const DRAFT_KEY = "draft.json";
const LIVE_KEY = "live.json";

interface SavedContent {
  content: SiteContent;
  /** When the draft was saved */
  savedAt: string;
}

export interface Draft {
  content: SiteContent;
  savedAt: string | null;
  /** The savedAt of the draft visitors are seeing */
  liveSavedAt: string | null;
}

/** Thrown when the draft was changed somewhere else, like in another tab */
export class ContentChangedError extends Error {}

/** Posts used to pick from the people list, so bring over the people they use */
const getAuthorsFromPeople = ({ posts, people }: SiteContent): AuthorEntry[] =>
  people
    .filter(({ id }) => posts.some((post) => post.authors?.includes(id)))
    .map(({ id, name, image }) => ({ id, name, ...(image && { image }) }));

/** Content saved before a part of the site existed gets that part's start */
const fillIn = (content: SiteContent): SiteContent => ({
  ...DEFAULT_CONTENT,
  ...content,
  authors: content.authors ?? getAuthorsFromPeople(content),
});

/** Loads Sass only when there is something to turn into CSS */
const addCss = async (content: SiteContent): Promise<SiteContent> =>
  (await import("./styles")).compileContent(content);

/** Content published before SCSS worked has none of the CSS made from it */
const isMissingCss = ({ site, pages, posts }: SiteContent): boolean =>
  [
    site.header,
    site.footer,
    ...[...pages, ...posts].flatMap(({ blocks }) =>
      blocks.map(({ props }) => props),
    ),
  ].some(({ css, compiledCss }) => css && compiledCss === undefined);

/**
 * Gets what visitors see
 * @returns Published content, or the starting content before the first publish
 */
export const getLiveContent = cache(async (): Promise<SiteContent> => {
  const live = await getContentStore().getJson<SavedContent>(LIVE_KEY);
  if (!live) return DEFAULT_CONTENT;
  const content = fillIn(live.content);
  return isMissingCss(content) ? addCss(content) : content;
});

/**
 * Gets what the editor works on
 * @returns Draft content and when it was saved
 */
export const getDraft = async (): Promise<Draft> => {
  const store = getContentStore();
  const [draft, live] = await Promise.all([
    store.getJson<SavedContent>(DRAFT_KEY),
    store.getJson<SavedContent>(LIVE_KEY),
  ]);

  return {
    content: fillIn(draft?.content ?? live?.content ?? DEFAULT_CONTENT),
    savedAt: draft?.savedAt ?? null,
    liveSavedAt: live?.savedAt ?? null,
  };
};

const checkUnchanged = (draft: SavedContent | null, basedOn: string | null) => {
  if ((draft?.savedAt ?? null) !== basedOn) throw new ContentChangedError();
};

/**
 * Saves the draft. Visitors don't see it until it is published.
 * @param content - Checked content
 * @param basedOn - savedAt of the copy these changes were made to
 * @returns When it was saved
 */
export const saveDraft = async (
  content: SiteContent,
  basedOn: string | null,
): Promise<string> => {
  const store = getContentStore();
  checkUnchanged(await store.getJson<SavedContent>(DRAFT_KEY), basedOn);

  const savedAt = new Date().toISOString();
  await store.setJson(DRAFT_KEY, { content, savedAt });
  return savedAt;
};

/**
 * Shows the draft to visitors
 * @param basedOn - savedAt of the draft the editor is looking at
 */
export const publishDraft = async (basedOn: string | null): Promise<void> => {
  const store = getContentStore();
  const draft = await store.getJson<SavedContent>(DRAFT_KEY);
  checkUnchanged(draft, basedOn);
  if (!draft) return;
  const content = await addCss(fillIn(draft.content));
  await store.setJson(LIVE_KEY, { ...draft, content });
};
