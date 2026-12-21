import "server-only";
import { cookies, headers } from "next/headers";
import { readToken } from "./token";

export const SESSION_COOKIE = "edit-session";

/** Holds nothing secret. It only tells the site to show the Edit button. */
export const HINT_COOKIE = "can-edit";

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const getOwnerEmail = () => normalizeEmail(process.env.EDIT_OWNER_EMAIL ?? "");

/**
 * Checks if an email belongs to the site's owner
 * @param email - Email to check
 * @returns True for the owner
 */
export const isOwner = (email: string): boolean =>
  getOwnerEmail() !== "" && normalizeEmail(email) === getOwnerEmail();

/**
 * Edit mode needs no sign-in while developing, until an owner is set
 * @returns True if sign-in is skipped
 */
export const isSignInSkipped = (): boolean =>
  process.env.NODE_ENV === "development" && getOwnerEmail() === "";

const isLocalHost = (host: string | null): boolean =>
  /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host ?? "");

/**
 * Checks if this visitor may edit the site
 * @returns True if they may
 */
export const canEdit = async (): Promise<boolean> => {
  // Other devices on the same network can reach the dev server, so check
  if (isSignInSkipped()) return isLocalHost((await headers()).get("host"));

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;

  try {
    const email = readToken(token, "session");
    return email !== null && isOwner(email);
  } catch {
    return false;
  }
};
