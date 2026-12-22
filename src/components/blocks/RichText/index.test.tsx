import { render, screen } from "@testing-library/react";
import RichText from "./index";

describe("RichText", () => {
  it("renders one column", () => {
    const { container } = render(<RichText columns={[<p key="a">Copy</p>]} />);
    expect(screen.getByText("Copy")).toBeInTheDocument();
    expect(container.querySelector(".grid")).toHaveClass("grid-1");
  });

  it("matches the grid to the columns and can be centered", () => {
    const { container } = render(<RichText columns={["A", "B", "C"]} centered />);
    expect(container.querySelector(".grid")).toHaveClass(
      "grid-3",
      "rich-text-centered",
    );
  });
});
