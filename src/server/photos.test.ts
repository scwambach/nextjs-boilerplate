/** @jest-environment node */
import { getPhoto, isPhotoType, listPhotos, savePhoto } from "./photos";

const files = new Map<string, ArrayBuffer>();
jest.mock("./store", () => ({
  getContentStore: () => ({
    getFile: async (key: string) => files.get(key) ?? null,
    setFile: async (key: string, file: ArrayBuffer) => files.set(key, file),
    list: async () => [...files.keys()].sort(),
  }),
}));

describe("photos", () => {
  it("allows pictures but not SVG, which can hold code", () => {
    expect(isPhotoType("image/webp")).toBe(true);
    expect(isPhotoType("image/svg+xml")).toBe(false);
    expect(isPhotoType("constructor")).toBe(false);
  });

  it("saves a picture and gives it back", async () => {
    const photo = new Uint8Array([1]).buffer;
    const url = await savePhoto(photo, "image/jpeg");
    expect(url).toMatch(/^\/api\/photos\/\d+-[a-f0-9]{8}\.jpg$/);
    expect(await listPhotos()).toEqual([url]);
    expect(await getPhoto(url.split("/").pop() ?? "")).toEqual({
      data: photo,
      type: "image/jpeg",
    });
  });

  it("leaves cropped copies out of the list", async () => {
    const photo = await savePhoto(new ArrayBuffer(1), "image/png");
    const crop = await savePhoto(new ArrayBuffer(2), "image/png", true);
    const list = await listPhotos();
    expect(list).toContain(photo);
    expect(list).not.toContain(crop);
    const saved = await getPhoto(crop.split("/").pop() as string);
    expect(saved?.type).toBe("image/png");
  });

  it("only gives out photos", async () => {
    expect(await getPhoto("../draft.json")).toBeNull();
    expect(await getPhoto("1-00000000.png")).toBeNull();
  });
});
