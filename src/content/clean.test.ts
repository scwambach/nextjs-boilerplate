import { cleanContent } from "./clean";
import { DEFAULT_CONTENT } from "./defaults";
import { BLOCK_TYPES, BLOCKS } from "./schema";

const empty = {
  site: {},
  pages: [],
  posts: [],
  authors: [],
  events: [],
  people: [],
};

const cleanBlock = (type: string, props: object) =>
  cleanContent({
    ...empty,
    pages: [{ id: "a", title: "A", blocks: [{ id: "b", type, props }] }],
  })?.pages[0].blocks[0]?.props;

describe("cleanContent", () => {
  it("keeps the starting content exactly as it is", () => {
    expect(cleanContent(DEFAULT_CONTENT)).toEqual(DEFAULT_CONTENT);
  });

  it.each(BLOCK_TYPES)("keeps a new %s block as it is", (type) => {
    expect(cleanBlock(type, BLOCKS[type].starter)).toEqual(
      BLOCKS[type].starter,
    );
  });

  it("turns away things that aren't site content", () => {
    expect(cleanContent(null)).toBeNull();
    expect(cleanContent("hi")).toBeNull();
    expect(cleanContent({ ...empty, posts: undefined })).toBeNull();
  });

  it("cleans the header and footer, and fills in missing parts", () => {
    const result = cleanContent({
      ...empty,
      site: {
        header: {
          menu: [
            {
              label: "More",
              items: [{ label: "Bad", href: "javascript:alert(1)" }],
            },
          ],
        },
        extra: {},
      },
    });
    expect(result?.site).toEqual({
      settings: {},
      header: { menu: [{ label: "More", items: [{ label: "Bad" }] }] },
      footer: {},
    });
    expect(cleanContent({ ...empty, site: undefined })).toBeNull();
  });

  it("drops unknown blocks and fields", () => {
    expect(cleanBlock("Script", {})).toBeUndefined();
    expect(cleanBlock("constructor", {})).toBeUndefined();
    expect(cleanBlock("Alert", { title: "Hi", className: "x" })).toEqual({
      title: "Hi",
    });
  });

  it("cleans links, HTML and pictures", () => {
    expect(
      cleanBlock("ButtonRow", {
        items: [{ label: "Go", href: "javascript:alert(1)" }],
      }),
    ).toEqual({ items: [{ label: "Go" }] });
    expect(
      cleanBlock("RichText", { columns: ["<p onclick=x>Hi</p>"] }),
    ).toEqual({ columns: ["<p>Hi</p>"] });
    expect(
      cleanBlock("Gallery", {
        items: [
          { src: "https://a.com/x.png", alt: "" },
          { src: "//a.com/x.png", alt: "" },
          { src: "/images/x.png", alt: "X" },
        ],
      }),
    ).toEqual({ items: [{ src: "/images/x.png", alt: "X" }] });
  });

  it("keeps good crops and hotspots, and drops bad ones", () => {
    const image = {
      src: "/api/photos/b.png",
      alt: "",
      original: "/images/a.png",
      crop: { top: 0.1, right: 0, bottom: 0.2, left: 0 },
      hotspot: { x: 0.5, y: 0.4, width: 0.2, height: 0.2 },
    };
    const clean = (changes: object) =>
      cleanBlock("Gallery", { items: [{ ...image, ...changes }] })?.items;
    const { original, crop, hotspot, ...plain } = image;

    expect(clean({})).toEqual([image]);
    expect(clean({ original: "https://a.com/x.png" })).toEqual([
      { ...plain, hotspot },
    ]);
    expect(clean({ crop: { ...crop, top: 0.8 } })).toEqual([
      { ...plain, hotspot },
    ]);
    expect(clean({ hotspot: { ...hotspot, x: "url(x)" } })).toEqual([
      { ...plain, original, crop },
    ]);
  });

  it("keeps CSS, even when it is half typed", () => {
    expect(cleanBlock("Alert", { css: "h2 {" })).toEqual({ css: "h2 {" });
    expect(cleanBlock("Alert", { css: " " })).toEqual({});
  });

  it("keeps picked people, and drops bad ids", () => {
    const people = ["ann", "../bad", 4];
    expect(cleanBlock("People", { source: "people", people })).toMatchObject({
      people: ["ann"],
    });
  });

  it("gives every page its own address", () => {
    const page = { title: "News", slug: "news", blocks: [] };
    const result = cleanContent({
      ...empty,
      pages: [page, page, { title: "Edit", blocks: [] }],
    });
    expect(result?.pages.map(({ slug }) => slug)).toEqual([
      "news",
      "news-2",
      "edit-2",
    ]);
  });
});
