import { getFreeSlug, makeId, slugify } from "./slug";

describe("slugs", () => {
  it("turns words into an address", () => {
    expect(slugify(" Our Café: News! ")).toBe("our-cafe-news");
    expect(slugify("!!!")).toBe("");
  });

  it("avoids addresses in use", () => {
    expect(getFreeSlug("News", ["news", "news-2"])).toBe("news-3");
    expect(getFreeSlug("Edit", [])).toBe("edit-2");
    expect(getFreeSlug("", [])).toBe("page");
  });

  it("makes different ids", () => {
    expect(makeId()).toMatch(/^[a-z0-9]{10}$/);
    expect(makeId()).not.toBe(makeId());
  });
});
