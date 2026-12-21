import { render, screen } from "@testing-library/react";
import BlockWrapper from "./index";

describe("BlockWrapper", () => {
  it("renders the heading, subheading and children", () => {
    render(
      <BlockWrapper heading="Title" subheading="Intro">
        Body
      </BlockWrapper>,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Title" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Intro")).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("applies id, background, container and class name", () => {
    const { container } = render(
      <BlockWrapper
        id="one"
        bgColor="tertiary"
        container="narrow"
        className="custom"
      >
        Body
      </BlockWrapper>,
    );
    const section = container.querySelector("section");
    expect(section).toHaveAttribute("id", "one");
    expect(section).toHaveClass("block", "block-tertiary", "custom");
    expect(screen.getByText("Body")).toHaveClass("block-container-narrow");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});
