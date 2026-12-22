import { render, screen } from "@testing-library/react";
import CompareTable from "./index";

describe("CompareTable", () => {
  it("renders the heading and items", () => {
    render(<CompareTable heading="$10" items={["One", "Two"]} />);
    expect(screen.getByRole("heading", { name: "$10" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("article")).not.toHaveClass(
      "compare-table-highlight",
    );
  });

  it("renders the optional parts", () => {
    render(
      <CompareTable
        heading="$20"
        items={["One"]}
        eyebrow="Pro"
        subheading="Per month"
        tag="Popular"
        highlight
        variant="secondary"
        link={{ label: "Choose Pro", href: "/pro" }}
      />,
    );
    expect(screen.getByRole("article")).toHaveClass(
      "compare-table-highlight",
      "compare-table-secondary",
    );
    expect(screen.getByText("Pro")).toBeInTheDocument();
    expect(screen.getByText("Per month")).toBeInTheDocument();
    expect(screen.getByText("Popular")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Choose Pro" })).toBeInTheDocument();
  });
});
