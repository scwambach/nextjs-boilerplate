import {
  getAt,
  insertAt,
  joinPath,
  moveAt,
  removeAt,
  setAt,
  splitPath,
} from "./path";

const root = { a: { b: [{ c: 1 }, { c: 2 }] }, other: {} };

describe("content paths", () => {
  it("joins and splits paths", () => {
    expect(joinPath("a", "", 0, "b")).toBe("a.0.b");
    expect(splitPath("a.b.2")).toEqual({ list: "a.b", index: 2 });
  });

  it("reads values and ignores missing ones", () => {
    expect(getAt(root, "a.b.1.c")).toBe(2);
    expect(getAt(root, "a.x.y")).toBeUndefined();
    expect(getAt(root, "constructor")).toBeUndefined();
  });

  it("changes a copy and leaves the rest alone", () => {
    const next = setAt(root, "a.b.0.c", 9);
    expect(next.a.b).toEqual([{ c: 9 }, { c: 2 }]);
    expect(root.a.b[0].c).toBe(1);
    expect(next.other).toBe(root.other);
    expect(next.a.b[1]).toBe(root.a.b[1]);
  });

  it("creates missing objects and removes undefined values", () => {
    expect(setAt({}, "link.label", "Go")).toEqual({ link: { label: "Go" } });
    expect(setAt({ a: 1, b: 2 }, "a", undefined)).toEqual({ b: 2 });
  });

  it("adds, removes and moves list items", () => {
    const list = { items: ["a", "b"] };
    expect(insertAt(list, "items", 1, "x").items).toEqual(["a", "x", "b"]);
    expect(insertAt({}, "items", 0, "x")).toEqual({ items: ["x"] });
    expect(removeAt(list, "items", 0).items).toEqual(["b"]);
    expect(moveAt(list, "items", 0, 1).items).toEqual(["b", "a"]);
    expect(moveAt(list, "items", 0, -1)).toBe(list);
  });
});
