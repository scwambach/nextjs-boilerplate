import { render, screen } from "@testing-library/react";
import Authors from "./index";

describe("Authors", () => {
  it("shows an avatar for each author and their joined names", () => {
    render(<Authors authors={[{ name: "Ann Lee" }, { name: "Bob Ray" }]} />);
    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(screen.getByText("BR")).toBeInTheDocument();
    expect(screen.getByText("Ann Lee and Bob Ray")).toBeInTheDocument();
  });

  it("renders nothing without authors", () => {
    const { container } = render(<Authors authors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
