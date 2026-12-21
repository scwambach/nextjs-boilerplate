/** @jest-environment node */
import { canEdit, isOwner } from "./auth";
import { createToken } from "./token";

let host = "localhost:3000";
let session: string | undefined;
jest.mock("next/headers", () => ({
  headers: async () => new Headers({ host }),
  cookies: async () => ({ get: () => session && { value: session } }),
}));

const original = process.env;

describe("canEdit", () => {
  beforeEach(() => {
    process.env = { ...original, EDIT_AUTH_SECRET: "a".repeat(32) };
    delete process.env.EDIT_OWNER_EMAIL;
    host = "localhost:3000";
    session = undefined;
  });
  afterAll(() => {
    process.env = original;
  });

  it("is open on this computer while developing", async () => {
    jest.replaceProperty(process, "env", {
      ...process.env,
      NODE_ENV: "development",
    });
    expect(await canEdit()).toBe(true);
    host = "192.168.1.5:3000";
    expect(await canEdit()).toBe(false);
  });

  it("is locked on the live site until an owner is set", async () => {
    session = createToken("session", "");
    expect(await canEdit()).toBe(false);
    expect(isOwner("")).toBe(false);
  });

  it("only lets the owner in", async () => {
    process.env.EDIT_OWNER_EMAIL = "Owner@Example.com";
    expect(await canEdit()).toBe(false);
    session = createToken("session", "owner@example.com");
    expect(await canEdit()).toBe(true);
    session = createToken("session", "other@example.com");
    expect(await canEdit()).toBe(false);
    session = createToken("link", "owner@example.com");
    expect(await canEdit()).toBe(false);
  });
});
