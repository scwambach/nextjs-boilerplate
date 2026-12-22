import { render, screen } from "@testing-library/react";
import LinkObject from "./index";

describe("LinkObject", () => {
  it("opens site pages in the same tab", () => {
    render(<LinkObject href="/about">About</LinkObject>);
    const link = screen.getByRole("link", { name: "About" });
    expect(link).toHaveAttribute("href", "/about");
    expect(link).not.toHaveAttribute("target");
  });

  it("opens other websites safely in a new tab", () => {
    render(
      <LinkObject href="https://example.com" ariaLabel="Example site">
        Go
      </LinkObject>,
    );
    const link = screen.getByRole("link", { name: "Example site" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("leaves phone links alone", () => {
    render(<LinkObject href="tel:555">Call</LinkObject>);
    expect(screen.getByRole("link")).not.toHaveAttribute("target");
  });
});
