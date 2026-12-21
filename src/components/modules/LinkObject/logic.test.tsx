import { getLinkType } from "./logic";

describe("getLinkType", () => {
  it.each([
    ["/about", "internal"],
    ["https://example.com", "external"],
    ["//example.com", "external"],
    ["#section", "plain"],
    ["mailto:hi@example.com", "plain"],
    ["tel:5551234", "plain"],
  ])("treats %s as %s", (href, expected) => {
    expect(getLinkType(href)).toBe(expected);
  });
});
