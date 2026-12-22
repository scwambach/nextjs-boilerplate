import { findFieldElement } from "./logic";

it("finds the closest field", () => {
  document.body.innerHTML = `
    <div data-field-path="e.0.title"></div>
    <div data-field-path="e.0.location" id="outer">
      <div data-field-path="e.0.location.name" id="inner"></div>
    </div>`;
  const find = (path: string) => findFieldElement(document.body, path)?.id;
  expect(find("e.0.location.name")).toBe("inner");
  expect(find("e.0.location.address")).toBe("outer");
  expect(find("e.0")).toBeUndefined();
});
