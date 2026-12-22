import { render, screen } from "@testing-library/react";
import EditButton from "./index";

let pathname = "/blog/news";
jest.mock("next/navigation", () => ({ usePathname: () => pathname }));

describe("EditButton", () => {
  beforeEach(() => {
    pathname = "/blog/news";
  });

  it("is hidden from visitors", () => {
    const { container } = render(<EditButton />);
    expect(container).toBeEmptyDOMElement();
  });

  it("opens the page you are on", () => {
    render(<EditButton alwaysShow />);
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute(
      "href",
      "/edit?page=%2Fblog%2Fnews",
    );
  });

  it("is hidden in Edit mode", () => {
    pathname = "/edit";
    const { container } = render(<EditButton alwaysShow />);
    expect(container).toBeEmptyDOMElement();
  });
});
