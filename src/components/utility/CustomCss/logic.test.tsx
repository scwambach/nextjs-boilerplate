import { scopeCss } from "./logic";

it("points every rule at the block", () => {
  const css = scopeCss(
    "a",
    "custom-css-block { top: 0; } custom-css-block h2 { top: 0; }",
  );
  expect(css.match(/\[data-custom-css="a"\]/g)).toHaveLength(4);
  expect(css).not.toContain("custom-css-block");
  expect(css).toMatch(/\) h2 \{/);
});
