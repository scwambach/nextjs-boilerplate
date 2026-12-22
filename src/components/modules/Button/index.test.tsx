import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "./index";

describe("Button", () => {
  it("renders a button and handles clicks", async () => {
    const onClick = jest.fn();
    render(<Button label="Save" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a link when given an address", () => {
    render(<Button label="About" href="/about" variant="secondary" />);
    const link = screen.getByRole("link", { name: "About" });
    expect(link).toHaveAttribute("href", "/about");
    expect(link).toHaveClass("button", "secondary");
  });

  it("keeps the icon out of the accessible name", () => {
    render(<Button label="Go" icon={<span>arrow</span>} />);
    expect(screen.getByRole("button", { name: "Go" })).toBeInTheDocument();
  });

  it("can be disabled", () => {
    render(<Button label="Save" type="submit" disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
