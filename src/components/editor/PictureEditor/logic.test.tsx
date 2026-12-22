import { sendPhoto } from "@/components/editor/PicturePicker/logic";
import {
  applyShape,
  dragCrop,
  fitHotspot,
  getPreviewStyles,
  moveCrop,
} from "./logic";

jest.mock("@/components/editor/PicturePicker/logic", () => ({
  MAX_BYTES: 1000,
  sendPhoto: jest.fn().mockResolvedValue("/api/photos/new-crop.jpg"),
}));

const none = { top: 0, right: 0, bottom: 0, left: 0 };
const crop = { top: 0, right: 0.5, bottom: 0.25, left: 0 };
const picture = { naturalWidth: 400, naturalHeight: 200 } as HTMLImageElement;

beforeEach(() => {
  jest.clearAllMocks();
  HTMLCanvasElement.prototype.getContext = jest
    .fn()
    .mockReturnValue({ drawImage: jest.fn() });
  HTMLCanvasElement.prototype.toBlob = (done, type) =>
    done(new Blob(["x"], { type }));
});

describe("crop", () => {
  it("drags corners and stops at the edges", () => {
    expect(dragCrop(none, ["top", "left"], 0.2, -0.3)).toEqual({
      ...none,
      left: 0.2,
    });
    expect(dragCrop(none, ["right"], -5, 0).right).toBe(0.95);
  });

  it("moves without changing size", () => {
    expect(moveCrop(crop, 9, 0.1)).toEqual({
      top: 0.1,
      right: 0,
      bottom: 0.15,
      left: 0.5,
    });
  });

  it("keeps the hotspot inside", () => {
    const hotspot = { x: 0.9, y: 0.1, width: 0.8, height: 0.2 };
    expect(fitHotspot(hotspot, crop)).toEqual({
      x: 0.25,
      y: 0.1,
      width: 0.5,
      height: 0.2,
    });
  });

  it("fills a preview without stretching", () => {
    const { part } = getPreviewStyles({ crop: none }, 2, 1);
    expect(part).toEqual({
      width: "200%",
      height: "100%",
      left: "-50%",
      top: "0%",
    });
  });
});

describe("applyShape", () => {
  const image = { src: "/images/a.jpg", alt: "A" };

  it("saves a cropped copy and keeps the original", async () => {
    expect(await applyShape(image, picture, { crop })).toEqual({
      src: "/api/photos/new-crop.jpg",
      alt: "A",
      width: 200,
      height: 150,
      original: "/images/a.jpg",
      crop,
    });
    expect(sendPhoto).toHaveBeenCalledWith(expect.any(Blob), true);
  });

  it("doesn't upload again when only the hotspot changes", async () => {
    const cropped = { ...image, src: "/c.jpg", original: image.src, crop };
    const hotspot = { x: 0.2, y: 0.2, width: 0.1, height: 0.1 };
    expect(await applyShape(cropped, picture, { crop, hotspot })).toMatchObject(
      { src: "/c.jpg", hotspot },
    );
    expect(sendPhoto).not.toHaveBeenCalled();
  });

  it("goes back to the original", async () => {
    const cropped = { ...image, src: "/c.jpg", original: image.src, crop };
    expect(await applyShape(cropped, picture, { crop: none })).toEqual({
      ...image,
      width: 400,
      height: 200,
    });
  });

  it("says so when the copy is too big", async () => {
    HTMLCanvasElement.prototype.toBlob = (done) =>
      done(new Blob(["x".repeat(1001)]));
    await expect(applyShape(image, picture, { crop })).rejects.toThrow(
      "too big",
    );
  });
});
