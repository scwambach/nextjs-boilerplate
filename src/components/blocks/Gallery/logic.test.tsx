import { getNextImage } from "./logic";

describe("getNextImage", () => {
  it.each([
    ["ArrowRight", 0, 1],
    ["ArrowRight", 2, 2],
    ["ArrowLeft", 2, 1],
    ["ArrowLeft", 0, 0],
    ["a", 1, 1],
  ])("%s from %i goes to %i", (key, index, expected) => {
    expect(getNextImage(key, index, 3)).toBe(expected);
  });
});
