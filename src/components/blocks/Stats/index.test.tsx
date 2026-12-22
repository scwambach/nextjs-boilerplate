import { render, screen } from "@testing-library/react";
import Stats from "./index";

const makeItems = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    title: `Stat ${index}`,
    value: index + 100,
  }));

describe("Stats", () => {
  it("gives each stat a column", () => {
    const { container } = render(<Stats items={makeItems(4)} />);
    expect(screen.getByText("103")).toBeInTheDocument();
    expect(container.querySelector(".grid")).toHaveClass("grid-4");
  });

  it("stops at six columns", () => {
    const { container } = render(<Stats items={makeItems(8)} />);
    expect(container.querySelector(".grid")).toHaveClass("grid-6");
  });
});
