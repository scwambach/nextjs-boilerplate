import { render, screen } from "@testing-library/react";
import Heading from "./index";

describe("Heading", () => {
  it("defaults to level two", () => {
    render(<Heading>Title</Heading>);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Title",
    );
  });

  it("applies the level and class name", () => {
    render(
      <Heading level={5} className="custom">
        Title
      </Heading>,
    );
    expect(screen.getByRole("heading", { level: 5 })).toHaveClass("custom");
  });
});
