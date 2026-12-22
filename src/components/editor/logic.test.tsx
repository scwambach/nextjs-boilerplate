import { DEFAULT_CONTENT as content } from "@/content/defaults";
import { getAt } from "@/content/path";
import {
  changeValue,
  copyEntry,
  copyItem,
  createBlock,
  createEntry,
  findCollection,
  findEntry,
  getCrumbs,
  getEditorUrl,
  getLabel,
  getPublicPath,
} from "./logic";

const cardsIndex = content.pages[0].blocks.findIndex(
  ({ type }) => type === "Cards",
);
const cards = `pages.0.blocks.${cardsIndex}.props`;

describe("getCrumbs", () => {
  it("lists every level, from the page to the button", () => {
    const crumbs = getCrumbs(content, `${cards}.items.1.links.0.label`);
    expect(crumbs.map(({ label }) => label)).toEqual([
      "Page",
      "Cards",
      "Card 2",
      "Button 1",
    ]);
    expect(crumbs[1].path).toBe(`pages.0.blocks.${cardsIndex}`);
    expect(crumbs[3].path).toBe(`${cards}.items.1.links.0`);
  });

  it("gives a gallery picture its own level", () => {
    const index = content.pages[0].blocks.findIndex(
      ({ type }) => type === "Gallery",
    );
    const crumb = getCrumbs(
      content,
      `pages.0.blocks.${index}.props.items.2`,
    ).at(-1);
    expect(crumb?.single?.type).toBe("image");
  });

  it("lists the levels of a dropdown link", () => {
    const crumbs = getCrumbs(content, "site.header.menu.1.items.0.label");
    expect(crumbs.map(({ label }) => label)).toEqual([
      "Header",
      "Menu item 2",
      "Dropdown link 1",
    ]);
    expect(getCrumbs(content, "site.nothing")).toEqual([]);
    expect(getCrumbs(content, "site")).toEqual([]);
  });

  it("stops where the content stops", () => {
    expect(getCrumbs(content, `${cards}.items.99.title`)).toHaveLength(2);
    expect(getCrumbs(content, "pages.99")).toEqual([]);
    expect(getCrumbs(content, "nothing.0")).toEqual([]);
  });
});

describe("changeValue", () => {
  const draft = {
    ...content,
    posts: [createEntry(content, "posts", "2026-01-01"), ...content.posts],
  } as typeof content;

  it("keeps the address in step with the title of a hidden post", () => {
    const next = changeValue(draft, "posts.0.title", "Big News");
    expect(next.posts[0].slug).toBe("big-news");
    // Works letter by letter too
    expect(changeValue(next, "posts.0.title", "Big News 2").posts[0].slug).toBe(
      "big-news-2",
    );
  });

  it("never picks an address another post uses", () => {
    const next = changeValue(draft, "posts.0.title", "Welcome to the blog");
    expect(next.posts[0].slug).toBe("welcome-to-the-blog-2");
  });

  it("keeps a chosen or public address", () => {
    const chosen = changeValue(draft, "posts.0.slug", "mine");
    expect(changeValue(chosen, "posts.0.title", "X").posts[0].slug).toBe(
      "mine",
    );
    expect(changeValue(content, "posts.0.title", "X").posts[0].slug).toBe(
      "welcome-to-the-blog",
    );
  });
});

describe("new things", () => {
  it("makes blocks and entries with their own ids", () => {
    expect(createBlock("Alert").id).not.toBe(createBlock("Alert").id);
    const post = createEntry(content, "posts", "2026-01-01");
    expect(post).toMatchObject({ date: "2026-01-01" });
    expect(post.published).toBeUndefined();
    expect(getAt(post, "blocks.0.id")).toBeTruthy();
  });

  it("copies without sharing ids or addresses", () => {
    const copy = copyEntry(content, "posts", 0);
    expect(copy).toMatchObject({
      title: "Welcome to the blog (copy)",
      slug: "welcome-to-the-blog-copy",
    });
    expect(copy.published).toBeUndefined();
    expect(copy.id).not.toBe(content.posts[0].id);
    expect(getAt(copy, "blocks.0.id")).not.toBe(content.posts[0].blocks[0].id);
    expect(copyItem("word")).toBe("word");
    expect(copyEntry(content, "authors", 0).name).toBe("Jane Smith (copy)");
    // A block's "Link name" is content, so it stays
    expect(copyItem({ id: "cards" })).toEqual({ id: "cards" });
  });
});

it("names things by their words", () => {
  expect(getLabel({ title: "", heading: "Hi" }, "Card")).toBe("Hi");
  expect(getLabel("<p>Bold <b>words</b></p>", "Text")).toBe("Bold words");
  expect(getLabel({ name: "Ann", title: "Writer" }, "Person")).toBe("Ann");
  expect(getLabel({}, "Card")).toBe("Card");
});

it("opens the same spot again from its address", () => {
  const entry = { collection: "posts", id: "welcome" } as const;
  expect(getEditorUrl(entry, "posts", "page")).toBe(
    "/edit?open=posts.welcome&view=page",
  );
  expect(getEditorUrl(null, "events", "form")).toBe("/edit?list=events");
  expect(findCollection("events", null)).toBe("events");
  expect(findCollection("events", entry)).toBe("posts");
  expect(findCollection("constructor", null)).toBe("pages");
  expect(findCollection("people", { collection: "site", id: "header" })).toBe(
    "people",
  );
});

it("finds what to open", () => {
  expect(findEntry(content, { page: "/blog/welcome-to-the-blog" })).toEqual({
    collection: "posts",
    id: "welcome",
  });
  expect(findEntry(content, { page: "/blocks" })?.id).toBe("blocks");
  expect(findEntry(content, { open: "people.bob-johnson" })).toEqual({
    collection: "people",
    id: "bob-johnson",
  });
  expect(findEntry(content, { open: "site.footer" })).toEqual({
    collection: "site",
    id: "footer",
  });
  expect(findEntry(content, { open: "site.nothing" })).toBeNull();
  expect(findEntry(content, { page: "/" })).toBeNull();
  expect(findEntry(content, { open: "constructor.x" })).toBeNull();
});

it("only links to pages visitors can open", () => {
  expect(getPublicPath(content, { collection: "posts", id: "welcome" })).toBe(
    "/blog/welcome-to-the-blog",
  );
  expect(
    getPublicPath(content, { collection: "people", id: "bob-johnson" }),
  ).toBeNull();
});
