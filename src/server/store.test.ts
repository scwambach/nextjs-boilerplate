/** @jest-environment node */
import { getStore } from "@netlify/blobs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createLocalStore, getContentStore } from "./store";

jest.mock("@netlify/blobs", () => ({ getStore: jest.fn() }));

describe("createLocalStore", () => {
  let folder: string;

  beforeEach(async () => {
    folder = await mkdtemp(path.join(tmpdir(), "store-"));
  });
  afterEach(() => rm(folder, { recursive: true }));

  it("saves and reads data and files", async () => {
    const store = createLocalStore(folder);
    await store.setJson("draft.json", { a: 1 });
    await store.setFile("photos/2.png", new Uint8Array([1, 2]).buffer);
    await store.setFile("photos/1.png", new Uint8Array([3]).buffer);

    expect(await store.getJson("draft.json")).toEqual({ a: 1 });
    expect(await store.getFile("photos/2.png")).toHaveProperty("byteLength", 2);
    expect(await store.list("photos/")).toEqual([
      "photos/1.png",
      "photos/2.png",
    ]);
  });

  it("answers with nothing when there is nothing", async () => {
    const store = createLocalStore(folder);
    expect(await store.getJson("draft.json")).toBeNull();
    expect(await store.list("photos/")).toEqual([]);
  });

  it("never leaves its folder", async () => {
    const store = createLocalStore(folder);
    await expect(store.getFile("../secret")).rejects.toThrow("Bad storage key");
    await expect(store.getFile("/etc/hosts")).rejects.toThrow(
      "Bad storage key",
    );
  });
});

describe("getContentStore on Netlify", () => {
  const get = jest.fn();
  const list = jest.fn();

  beforeEach(() => {
    jest.mocked(getStore).mockReturnValue({ get, list } as never);
    get.mockReset();
  });

  it("never reads a key that isn't there, because that can hang", async () => {
    list.mockResolvedValue({ blobs: [{ key: "live.json.old" }] });
    const store = getContentStore();
    expect(await store.getJson("live.json")).toBeNull();
    expect(await store.getFile("live.json")).toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  it("reads a key that is there", async () => {
    list.mockResolvedValue({ blobs: [{ key: "live.json" }] });
    get.mockResolvedValue({ a: 1 });
    expect(await getContentStore().getJson("live.json")).toEqual({ a: 1 });
  });
});
