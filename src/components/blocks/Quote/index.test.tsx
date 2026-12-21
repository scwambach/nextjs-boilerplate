import { render, screen } from "@testing-library/react";
import Quote from "./index";

describe("Quote", () => {
  it("renders a quote on its own", () => {
    const { container } = render(<Quote quote="Well done" />);
    expect(screen.getByText("Well done").tagName).toBe("BLOCKQUOTE");
    expect(container.querySelector("section")).toHaveClass("block-secondary");
    expect(container.querySelector("figcaption")).not.toBeInTheDocument();
  });

  it("credits a person", () => {
    render(
      <Quote
        quote="Well done"
        person={{ name: "Ann Lee", title: "CEO", company: "Acme" }}
      />,
    );
    expect(screen.getByText("Ann Lee")).toBeInTheDocument();
    expect(screen.getByText("CEO @ Acme")).toBeInTheDocument();
    expect(screen.getByText("AL")).toBeInTheDocument();
  });
});
