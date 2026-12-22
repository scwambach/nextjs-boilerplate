import { render } from "@testing-library/react";
import CustomCss from "./index";

const show = (css?: string) =>
  render(
    <CustomCss id="a" css={css}>
      <p>Hi</p>
    </CustomCss>,
  ).container;

it("wraps the block only when there is CSS", () => {
  expect(show().innerHTML).toBe("<p>Hi</p>");
  const container = show("color: red;");
  expect(container.querySelector("style")?.textContent).toMatch("color: red;");
  expect(container.querySelector('[data-custom-css="a"] > p')).not.toBeNull();
});
