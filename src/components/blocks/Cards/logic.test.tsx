import { getPage, getPageItems, goToPage, subscribeToPage } from "./logic";

describe("Cards logic", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it.each([
    ["?page=2", 2],
    ["?page=99", 3],
    ["?page=0", 1],
    ["?page=-1", 1],
    ["?page=abc", 1],
    ["?page=1.5", 1],
    ["", 1],
  ])("reads %s as page %i", (search, expected) => {
    expect(getPage(search, "page", 3)).toBe(expected);
  });

  it("gets the items on a page", () => {
    expect(getPageItems([1, 2, 3, 4, 5], 1, 2)).toEqual([1, 2]);
    expect(getPageItems([1, 2, 3, 4, 5], 3, 2)).toEqual([5]);
  });

  it("updates the address, keeps other values and tells listeners", () => {
    window.history.replaceState(null, "", "/?tag=news#list");
    const onChange = jest.fn();
    const unsubscribe = subscribeToPage(onChange);

    goToPage("page", 2);
    expect(window.location.search).toBe("?tag=news&page=2");
    expect(window.location.hash).toBe("#list");
    expect(onChange).toHaveBeenCalledTimes(1);

    unsubscribe();
    goToPage("page", 3);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
