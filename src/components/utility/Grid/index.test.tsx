import { render, screen } from "@testing-library/react";
import Grid from "./index";

describe("Grid", () => {
  it("defaults to three columns", () => {
    render(<Grid>Item</Grid>);
    expect(screen.getByText("Item")).toHaveClass("grid", "grid-3");
  });

  it("applies the column count and class name", () => {
    render(
      <Grid columns={5} className="custom">
        Item
      </Grid>,
    );
    expect(screen.getByText("Item")).toHaveClass("grid-5", "custom");
  });
});
