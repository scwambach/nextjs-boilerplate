/** @jest-environment node */
import { createToken, readToken } from "./token";

const MINUTE = 60_000;

describe("tokens", () => {
  beforeEach(() => {
    process.env.EDIT_AUTH_SECRET = "a".repeat(32);
  });
  afterAll(() => {
    delete process.env.EDIT_AUTH_SECRET;
  });

  it("reads a token it made", () => {
    expect(readToken(createToken("link", "a@b.co"), "link")).toBe("a@b.co");
  });

  it("turns away links used as sessions", () => {
    expect(readToken(createToken("link", "a@b.co"), "session")).toBeNull();
  });

  it("turns away old tokens", () => {
    const token = createToken("link", "a@b.co", 0);
    expect(readToken(token, "link", 14 * MINUTE)).toBe("a@b.co");
    expect(readToken(token, "link", 16 * MINUTE)).toBeNull();
  });

  it("turns away changed, fake and empty tokens", () => {
    const [data, signature] = createToken("link", "a@b.co").split(".");
    const fake = Buffer.from('{"purpose":"link"}').toString("base64url");
    expect(readToken(`${fake}.${signature}`, "link")).toBeNull();
    expect(readToken(`${data}.x`, "link")).toBeNull();
    expect(readToken(null, "link")).toBeNull();
  });

  it("needs a long secret", () => {
    process.env.EDIT_AUTH_SECRET = "short";
    expect(() => createToken("link", "a@b.co")).toThrow("32 characters");
  });
});
