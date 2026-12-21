import { render, screen } from "@testing-library/react";
import SectionHeading from "./index";

describe("SectionHeading", () => {
  it("renders the heading at the given level", () => {
    render(<SectionHeading heading="Title" headingLevel={4} />);
    expect(screen.getByRole("heading", { level: 4 })).toHaveTextContent(
      "Title",
    );
  });

  it("renders a subheading on its own", () => {
    render(<SectionHeading subheading="Intro" />);
    expect(screen.getByText("Intro")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("renders nothing when empty", () => {
    const { container } = render(<SectionHeading />);
    expect(container).toBeEmptyDOMElement();
  });
});
