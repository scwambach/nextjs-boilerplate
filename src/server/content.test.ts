/** @jest-environment node */
import { DEFAULT_CONTENT } from "@/content/defaults";
import {
  ContentChangedError,
  getDraft,
  getLiveContent,
  publishDraft,
  saveDraft,
} from "./content";

const data = new Map<string, unknown>();
jest.mock("./store", () => ({
  getContentStore: () => ({
    getJson: async (key: string) => data.get(key) ?? null,
    setJson: async (key: string, value: unknown) => data.set(key, value),
  }),
}));

const changed = { ...DEFAULT_CONTENT, posts: [] };

describe("drafts", () => {
  beforeEach(() => data.clear());

  it("starts with the starting content", async () => {
    expect(await getLiveContent()).toBe(DEFAULT_CONTENT);
    expect(await getDraft()).toEqual({
      content: DEFAULT_CONTENT,
      savedAt: null,
      liveSavedAt: null,
    });
  });

  it("hides changes from visitors until they are published", async () => {
    const savedAt = await saveDraft(changed, null);
    expect(await getLiveContent()).toBe(DEFAULT_CONTENT);

    await publishDraft(savedAt);
    expect(await getLiveContent()).toEqual(changed);
    expect(await getDraft()).toEqual({
      content: changed,
      savedAt,
      liveSavedAt: savedAt,
    });
  });

  it("adds the header and footer to content saved before they existed", async () => {
    const old: Partial<typeof changed> = { ...changed };
    delete old.site;
    data.set("draft.json", { content: old, savedAt: "t" });
    data.set("live.json", { content: old, savedAt: "t" });
    expect((await getDraft()).content.site).toBe(DEFAULT_CONTENT.site);
    expect((await getLiveContent()).site).toBe(DEFAULT_CONTENT.site);
    expect((await getLiveContent()).posts).toEqual([]);
  });

  it("makes authors from the people that older posts use", async () => {
    const old: Partial<typeof DEFAULT_CONTENT> = {
      ...DEFAULT_CONTENT,
      posts: [{ ...DEFAULT_CONTENT.posts[0], authors: ["ann"] }],
      people: [
        { id: "ann", name: "Ann Lee", title: "Writer" },
        { id: "bob", name: "Bob Ray" },
      ],
    };
    delete old.authors;
    data.set("draft.json", { content: old, savedAt: "t" });
    data.set("live.json", { content: old, savedAt: "t" });
    const authors = [{ id: "ann", name: "Ann Lee" }];
    expect((await getDraft()).content.authors).toEqual(authors);
    expect((await getLiveContent()).authors).toEqual(authors);
  });

  it("makes CSS from SCSS for visitors, now or when published", async () => {
    const styled = {
      ...changed,
      site: { ...changed.site, header: { css: "$c: red; color: $c;" } },
    };
    data.set("live.json", { content: styled, savedAt: "t" });
    const getCss = async () => (await getLiveContent()).site.header.compiledCss;
    expect(await getCss()).toMatch("color: red;");

    await publishDraft(await saveDraft(styled, null));
    expect(data.get("live.json")).toMatchObject({
      content: { site: { header: { compiledCss: await getCss() } } },
    });
  });

  it("never saves or publishes over changes made somewhere else", async () => {
    await saveDraft(changed, null);
    await expect(saveDraft(changed, null)).rejects.toThrow(ContentChangedError);
    await expect(publishDraft("old")).rejects.toThrow(ContentChangedError);
  });
});
