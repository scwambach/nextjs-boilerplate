import { IMAGE_SIZES, type ImageSize } from "@/image-sizes";
import {
  addPictureSizes,
  getPicturePosition,
  getPictureSizes,
  getPlaceSizes,
  IMAGE_SIZE_VARIABLES,
  getRenderedSource,
  getSmallPicture,
  getStretch,
} from "./picture";

const crop = { top: 0, right: 0, bottom: 0, left: 0 };

describe("getPicturePosition", () => {
  it("leaves pictures without a hotspot alone", () => {
    expect(getPicturePosition({ crop })).toBeUndefined();
  });

  it("lines up with a hotspot at an edge", () => {
    const hotspot = { x: 0.1, y: 0.9, width: 0.2, height: 0.2 };
    expect(getPicturePosition({ hotspot })).toBe("0% 100%");
  });

  it("measures inside the crop", () => {
    const hotspot = { x: 0.6, y: 0.5, width: 0.2, height: 1 };
    expect(getPicturePosition({ hotspot, crop: { ...crop, left: 0.5 } })).toBe(
      "0% 50%",
    );
  });

  it("keeps the whole hotspot in view whenever it fits", () => {
    for (const x of [0.2, 0.35, 0.6, 0.8]) {
      const hotspot = { x, y: 0.5, width: 0.3, height: 0.3 };
      const share = parseFloat(getPicturePosition({ hotspot }) ?? "") / 100;
      for (const shown of [0.3, 0.5, 0.9]) {
        const start = share * (1 - shown);
        expect(start).toBeLessThanOrEqual(x - 0.15 + 0.001);
        expect(start + shown).toBeGreaterThanOrEqual(x + 0.15 - 0.001);
      }
    }
  });
});

describe("getPictureSizes", () => {
  it("fits the columns and stops at the container", () => {
    expect(getPictureSizes({ columns: 4 })).toBe(
      "(min-width: 960px) min(25vw, 300px), (min-width: 640px) min(50vw, 600px), min(100vw, 1200px)",
    );
    expect(getPictureSizes({ container: "narrow" })).toBe("min(100vw, 800px)");
    expect(getPictureSizes({ columns: 2, columnsFrom: 768 })).toBe(
      "(min-width: 768px) min(50vw, 600px), min(100vw, 1200px)",
    );
  });

  it("asks for more when a wide picture is trimmed", () => {
    expect(getStretch({ width: 200, height: 100 }, 1)).toBe(2);
    expect(getStretch({ width: 100, height: 200 }, 1)).toBe(1);
    expect(getStretch(null, 1)).toBe(1);
    expect(getPictureSizes({ container: "narrow" }, 2)).toBe(
      "min(200vw, 1600px)",
    );
  });
});

describe("image sizes", () => {
  it("downloads what each place shows", () => {
    const wide = { width: 200, height: 100 };
    expect(getPlaceSizes("logoRow", wide)).toBe("min(100vw, 96px)");
    expect(getPlaceSizes("logoBanner", wide)).toBe("min(100vw, 320px)");
    expect(getPlaceSizes("eventPoster", null)).toBe("min(100vw, 160px)");
    expect(getPlaceSizes("gallery", wide, { columns: 2 })).toBe(
      "(min-width: 640px) min(100vw, 1200px), min(200vw, 2400px)",
    );
    expect(getPictureSizes({ columns: 2 }, 1, 300)).toBe(
      "(min-width: 640px) min(50vw, 300px), min(100vw, 300px)",
    );
  });

  it("gives every place CSS variables", () => {
    expect(IMAGE_SIZE_VARIABLES).toMatchObject({
      "--image-card-width": "100%",
      "--image-gallery-shape": "1",
      "--image-event-poster-width": "10rem",
      "--image-header-logo-height": "2.75rem",
    });
  });
});

describe("render sizes", () => {
  const { render } = IMAGE_SIZES.card;
  const setRender = (value: ImageSize["render"]) =>
    Object.assign(IMAGE_SIZES.card, { render: value });
  afterEach(() => setRender(render));

  it("uses one file of the width that is set", () => {
    setRender(640);
    const file = "/_next/image?url=%2Fa.jpg&w=640&q=75";
    expect(getRenderedSource("card", "/a.jpg")).toBe(file);
    expect(
      getRenderedSource("card", { src: "/a.jpg", width: 9, height: 9 }),
    ).toBe(file);
    setRender("640");
    expect(getRenderedSource("card", "/a.jpg")).toBe(file);
  });

  it("never goes over the largest", () => {
    setRender(9000);
    expect(getRenderedSource("card", "/a.jpg")).toContain("&w=2048&");
  });

  it("leaves automatic ones and drawings alone", () => {
    setRender("auto");
    expect(getRenderedSource("card", "/a.jpg")).toBeNull();
    setRender(640);
    expect(getRenderedSource("card", "/a.svg")).toBeNull();
    expect(getRenderedSource(undefined, "/a.jpg")).toBeNull();
  });
});

describe("small copies", () => {
  it("leaves drawings, GIFs and other sites alone", () => {
    for (const src of ["/a.svg", "/a.gif", "https://a.com/a.jpg", "//a.com/b"])
      expect(getSmallPicture(src, 64)).toEqual({ src });
  });

  it("sizes pictures in words", () => {
    const html =
      '<p><img src="/a.jpg" alt="A" width="900" height="500" loading="lazy"></p><p><img src="/b.svg" alt="" width="9" height="9" loading="lazy"></p>';
    const result = addPictureSizes(html, { container: "narrow" });
    expect(result).toContain('sizes="min(100vw, 800px)" alt="A" width="900"');
    expect(result).toContain("url=%2Fa.jpg&amp;w=640&amp;q=75 640w");
    expect(result).not.toContain("3840");
    expect(result).toContain('<img src="/b.svg" alt="" width="9"');
  });
});
