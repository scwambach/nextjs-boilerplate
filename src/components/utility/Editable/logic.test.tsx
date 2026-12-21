import { getFieldPath } from "./logic";

describe("getFieldPath", () => {
  it("adds the field to the path", () => {
    expect(getFieldPath({ path: "pages.0" }, "title")).toBe("pages.0.title");
    expect(getFieldPath({ path: "pages.0" }, "")).toBe("pages.0");
  });

  it("uses a full path as it is", () => {
    expect(getFieldPath({ path: "pages.0" }, "/posts.1")).toBe("posts.1");
    expect(getFieldPath({ path: null }, "/posts.1")).toBe("posts.1");
  });

  it("follows other names", () => {
    const scope = {
      path: "posts.0",
      aliases: { heading: "title", crumbs: null },
    };
    expect(getFieldPath(scope, "heading")).toBe("posts.0.title");
    expect(getFieldPath(scope, "tags.0.label")).toBe("posts.0.tags.0.label");
    expect(getFieldPath(scope, "crumbs.items.0")).toBeNull();
  });

  it("keeps everything inside a locked part locked", () => {
    expect(getFieldPath({ path: null }, "label")).toBeNull();
  });
});
