import { getNextTab } from "./logic";

describe("getNextTab", () => {
  it.each([
    ["ArrowRight", 0, 1],
    ["ArrowRight", 2, 0],
    ["ArrowLeft", 0, 2],
    ["Home", 2, 0],
    ["End", 0, 2],
    ["a", 1, null],
  ])("%s from %i goes to %s", (key, index, expected) => {
    expect(getNextTab(key, index, 3)).toBe(expected);
  });
});
