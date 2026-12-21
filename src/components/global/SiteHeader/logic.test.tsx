import { isCurrentPage, isPathInside } from "./logic";

it("knows what is selected", () => {
  expect(isPathInside("a.1.label", "a.1")).toBe(true);
  expect(isPathInside("a.1", "a.1")).toBe(true);
  expect(isPathInside("a.1", "a.1", false)).toBe(false);
  expect(isPathInside("a.10", "a.1")).toBe(false);
  expect(isPathInside(null, "a")).toBe(false);
});

it("finds the link to this page", () => {
  expect(isCurrentPage("/blog", "/blog")).toBe(true);
  expect(isCurrentPage("/blog#top", "/blog")).toBe(false);
  expect(isCurrentPage(undefined, "/")).toBe(false);
});
