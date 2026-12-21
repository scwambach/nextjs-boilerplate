import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Dots from "./index";

describe("Dots", () => {
  it("marks the active slide and reports clicks", async () => {
    const onSelect = jest.fn();
    render(<Dots count={3} activeIndex={1} onSelect={onSelect} />);
    expect(screen.getAllByRole("button")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await userEvent.click(screen.getByRole("button", { name: "Go to slide 3" }));
    expect(onSelect).toHaveBeenCalledWith(2);
  });
});
