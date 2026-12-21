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

  it("never saves or publishes over changes made somewhere else", async () => {
    await saveDraft(changed, null);
    await expect(saveDraft(changed, null)).rejects.toThrow(ContentChangedError);
    await expect(publishDraft("old")).rejects.toThrow(ContentChangedError);
  });
});
