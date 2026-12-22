/** @jest-environment node */
import { allowRequest } from "./rateLimit";

it("allows a few requests every 15 minutes", () => {
  expect(allowRequest("a", 2, 0)).toBe(true);
  expect(allowRequest("a", 2, 1)).toBe(true);
  expect(allowRequest("a", 2, 2)).toBe(false);
  expect(allowRequest("b", 2, 2)).toBe(true);
  expect(allowRequest("a", 2, 15 * 60_000 + 5)).toBe(true);
});
