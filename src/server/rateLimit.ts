import "server-only";

const WINDOW = 15 * 60_000;
const hits = new Map<string, number[]>();

/**
 * Slows down repeated requests. It forgets when the server restarts, so it is a
 * speed bump and not a wall.
 * @param key - Who is asking
 * @param limit - Requests allowed every 15 minutes
 * @param now - Current time
 * @returns True if the request is allowed
 */
export const allowRequest = (
  key: string,
  limit: number,
  now = Date.now(),
): boolean => {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW);
  const isAllowed = recent.length < limit;
  hits.set(key, isAllowed ? [...recent, now] : recent);
  return isAllowed;
};
