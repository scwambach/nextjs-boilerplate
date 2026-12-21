import { hasEditHint } from "./logic";

it("looks for the exact cookie", () => {
  expect(hasEditHint("a=1; can-edit=1")).toBe(true);
  expect(hasEditHint("not-can-edit=1; can-edit=10")).toBe(false);
  expect(hasEditHint("")).toBe(false);
});
