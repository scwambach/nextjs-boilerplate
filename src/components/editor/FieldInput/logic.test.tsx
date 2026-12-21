import { isShown, readNumber } from "./logic";

it("hides fields that depend on another choice", () => {
  const field = {
    name: "items",
    label: "Items",
    type: "text",
    when: { field: "source", is: "" },
  } as const;
  expect(isShown(field, {})).toBe(true);
  expect(isShown(field, { source: "posts" })).toBe(false);
});

it("reads numbers", () => {
  expect(readNumber("1.5")).toBe(1.5);
  expect(readNumber("0")).toBe(0);
  expect(readNumber(" ")).toBeUndefined();
  expect(readNumber("-")).toBeUndefined();
});
