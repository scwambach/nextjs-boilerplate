import "server-only";
import { getStore } from "@netlify/blobs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/** Where edited content and uploaded pictures are kept */
export interface Store {
  getJson<T>(key: string): Promise<T | null>;
  setJson(key: string, data: unknown): Promise<void>;
  getFile(key: string): Promise<ArrayBuffer | null>;
  setFile(key: string, data: ArrayBuffer): Promise<void>;
  /** Keys that start with the prefix, A to Z */
  list(prefix: string): Promise<string[]>;
}

const STORE_NAME = "site-content";

/** Used when Netlify's storage isn't there, such as on your own computer */
const LOCAL_FOLDER = path.join(process.cwd(), ".content-data");

const createNetlifyStore = (): Store => {
  // Throws when the site isn't running on Netlify
  const store = getStore({ name: STORE_NAME, consistency: "strong" });

  // On Netlify, reading a key that doesn't exist can hang until the page fails.
  // Listing always answers, so look there first.
  const exists = async (key: string) => {
    const { blobs } = await store.list({ prefix: key });
    return blobs.some((blob) => blob.key === key);
  };

  return {
    getJson: async <T>(key: string) =>
      (await exists(key))
        ? (((await store.get(key, { type: "json" })) as T | null) ?? null)
        : null,
    setJson: async (key, data) => {
      await store.setJSON(key, data);
    },
    getFile: async (key) =>
      (await exists(key)) ? store.get(key, { type: "arrayBuffer" }) : null,
    setFile: async (key, data) => {
      await store.set(key, data);
    },
    list: async (prefix) => {
      const { blobs } = await store.list({ prefix });
      return blobs.map((blob) => blob.key).sort();
    },
  };
};

const isMissing = (error: unknown): boolean =>
  (error as NodeJS.ErrnoException)?.code === "ENOENT";

/**
 * Keeps content in a folder on this computer
 * @param folder - Folder to use
 * @returns Store
 */
export const createLocalStore = (folder = LOCAL_FOLDER): Store => {
  // Keys become file names, so only plain ones are allowed
  const getPath = (key: string) => {
    if (!/^[\w][\w./-]*$/.test(key) || key.includes("..")) {
      throw new Error(`Bad storage key: ${key}`);
    }
    return path.join(/* turbopackIgnore: true */ folder, key);
  };

  const read = async (key: string) => {
    try {
      return await readFile(/* turbopackIgnore: true */ getPath(key));
    } catch (error) {
      if (isMissing(error)) return null;
      throw error;
    }
  };

  const write = async (key: string, data: string | Buffer) => {
    const file = getPath(key);
    await mkdir(/* turbopackIgnore: true */ path.dirname(file), {
      recursive: true,
    });
    await writeFile(/* turbopackIgnore: true */ file, data);
  };

  return {
    getJson: async <T>(key: string) => {
      const data = await read(key);
      return data ? (JSON.parse(data.toString("utf8")) as T) : null;
    },
    setJson: (key, data) => write(key, JSON.stringify(data, null, 2)),
    getFile: async (key) => {
      const data = await read(key);
      return data ? (new Uint8Array(data).buffer as ArrayBuffer) : null;
    },
    setFile: (key, data) => write(key, Buffer.from(data)),
    list: async (prefix) => {
      try {
        const names = await readdir(
          /* turbopackIgnore: true */ getPath(prefix),
        );
        return names.map((name) => `${prefix}${name}`).sort();
      } catch (error) {
        if (isMissing(error)) return [];
        throw error;
      }
    },
  };
};

/**
 * Gets the store for wherever the site is running
 * @returns Netlify's storage on Netlify, or a local folder anywhere else
 */
export const getContentStore = (): Store => {
  try {
    return createNetlifyStore();
  } catch (error) {
    if (process.env.NETLIFY === "true") throw error;
    return createLocalStore();
  }
};
