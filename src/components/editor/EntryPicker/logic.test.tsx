import { toggleId } from "./logic";

it("adds to the end, removes, and empties", () => {
  expect(toggleId(["b"], "a")).toEqual(["b", "a"]);
  expect(toggleId(["b", "a"], "b")).toEqual(["a"]);
  expect(toggleId(["a"], "a")).toBeUndefined();
});
