import { getImageSize } from "./logic";

const imported = { src: "/photo.jpg", width: 40, height: 30 };

describe("getImageSize", () => {
  it("uses the size of an imported image", () => {
    expect(getImageSize(imported)).toEqual({ width: 40, height: 30 });
  });

  it("prefers a full size override", () => {
    expect(getImageSize(imported, 8, 6)).toEqual({ width: 8, height: 6 });
    expect(getImageSize("/a.jpg", 8, 6)).toEqual({ width: 8, height: 6 });
  });

  it("returns null when an address has no full size", () => {
    expect(getImageSize("/a.jpg")).toBeNull();
    expect(getImageSize("/a.jpg", 8)).toBeNull();
  });
});
