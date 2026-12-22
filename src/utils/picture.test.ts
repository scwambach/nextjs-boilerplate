import { getPicturePosition } from "./picture";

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
