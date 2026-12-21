import { uploadPhoto } from "./logic";

const file = new File(["x"], "a.png", { type: "image/png" });

describe("uploadPhoto", () => {
  beforeEach(() => {
    global.createImageBitmap = jest
      .fn()
      .mockResolvedValue({ width: 800, height: 600, close: jest.fn() });
  });

  it("uploads a small photo as it is", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ url: "/p.png" }) });
    expect(await uploadPhoto(file)).toEqual({
      src: "/p.png",
      alt: "",
      width: 800,
      height: 600,
    });
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/edit/photos",
      expect.objectContaining({ body: file }),
    );
  });

  it("explains what went wrong", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue({
        ok: false,
        json: async () => ({ error: "Too big" }),
      });
    await expect(uploadPhoto(file)).rejects.toThrow("Too big");

    global.createImageBitmap = jest.fn().mockRejectedValue(new Error());
    await expect(uploadPhoto(file)).rejects.toThrow("isn't a picture");
  });
});
