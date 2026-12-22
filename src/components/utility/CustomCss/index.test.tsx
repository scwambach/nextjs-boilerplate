import { render, screen } from "@testing-library/react";
import { LiveCssContext } from "./context";
import CustomCss from "./index";

const show = (data: { css?: string; compiledCss?: string }) =>
  render(
    <CustomCss id="a" data={data}>
      <p>Hi</p>
    </CustomCss>,
  ).container;

it("wraps the block only when it has finished CSS", () => {
  expect(show({}).innerHTML).toBe("<p>Hi</p>");
  expect(show({ css: "color: red;" }).innerHTML).toBe("<p>Hi</p>");
  const container = show({ compiledCss: "custom-css-block { color: red; }" });
  expect(container.querySelector("style")?.textContent).toMatch("color: red;");
  expect(container.querySelector('[data-custom-css="a"] > p')).not.toBeNull();
});

it("lets Edit mode draw styles from what was typed", () => {
  render(
    <LiveCssContext value={({ id, source }) => `${id}: ${source}`}>
      <CustomCss id="a" data={{ css: "top: 0" }}>
        Hi
      </CustomCss>
    </LiveCssContext>,
  );
  expect(screen.getByText("a: top: 0")).toBeInTheDocument();
});
