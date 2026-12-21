import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const LINK_MINUTES = 15;
export const SESSION_DAYS = 30;

export type TokenPurpose = "link" | "session";

interface TokenData {
  purpose: TokenPurpose;
  email: string;
  expiresAt: number;
}

const getSecret = (): string => {
  const secret = process.env.EDIT_AUTH_SECRET ?? "";
  if (secret.length < 32) {
    throw new Error("EDIT_AUTH_SECRET must be at least 32 characters.");
  }
  return secret;
};

const sign = (data: string): Buffer =>
  createHmac("sha256", getSecret()).update(data).digest();

/**
 * Makes a signed token that can't be changed or faked
 * @param purpose - What it is for
 * @param email - Who it is for
 * @param now - Current time
 * @returns Token
 */
export const createToken = (
  purpose: TokenPurpose,
  email: string,
  now = Date.now(),
): string => {
  const minutes = purpose === "link" ? LINK_MINUTES : SESSION_DAYS * 24 * 60;
  const data = Buffer.from(
    JSON.stringify({ purpose, email, expiresAt: now + minutes * 60_000 }),
  ).toString("base64url");
  return `${data}.${sign(data).toString("base64url")}`;
};

/**
 * Checks a token
 * @param token - Token to check
 * @param purpose - What it must be for
 * @param now - Current time
 * @returns Who it is for, or null if it is fake, old or for something else
 */
export const readToken = (
  token: string | null | undefined,
  purpose: TokenPurpose,
  now = Date.now(),
): string | null => {
  const [data, signature, ...rest] = (token ?? "").split(".");
  if (!data || !signature || rest.length > 0) return null;

  const given = Buffer.from(signature, "base64url");
  const expected = sign(data);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return null;
  }

  const payload = JSON.parse(
    Buffer.from(data, "base64url").toString("utf8"),
  ) as TokenData;
  return payload.purpose === purpose && payload.expiresAt > now
    ? payload.email
    : null;
};
