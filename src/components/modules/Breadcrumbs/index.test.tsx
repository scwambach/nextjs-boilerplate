import { render, screen } from "@testing-library/react";
import Breadcrumbs from "./index";

describe("Breadcrumbs", () => {
  it("renders links and marks the current page", () => {
    render(
      <Breadcrumbs items={[{ label: "Home", href: "/" }]} current="Blog" />,
    );
    expect(
      screen.getByRole("navigation", { name: "Breadcrumb" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByText("Blog")).toHaveAttribute("aria-current", "page");
  });

  it("renders nothing when empty", () => {
    const { container } = render(<Breadcrumbs />);
    expect(container).toBeEmptyDOMElement();
  });
});
