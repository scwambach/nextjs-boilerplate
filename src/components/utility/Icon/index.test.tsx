import { render } from "@testing-library/react";
import { ICON_NAMES } from "@/content/icons";
import Icon from "./index";

describe("Icon", () => {
  it.each(ICON_NAMES)("draws %s", (name) => {
    const { container } = render(<Icon name={name} size={32} />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "32");
  });
});
