import { render, screen } from "@testing-library/react";
import Card from "./index";

describe("Card", () => {
  it("renders just a title", () => {
    render(<Card title="Hello" />);
    expect(
      screen.getByRole("heading", { level: 3, name: "Hello" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders every optional part", () => {
    render(
      <Card
        title="Hello"
        headingLevel={4}
        description="Copy"
        image={{ src: "/a.jpg", alt: "Photo" }}
        icon={<svg data-testid="icon" />}
        tags={[{ label: "News", variant: "primary" }]}
        date="2026-08-19"
        authors={[{ name: "Ann Lee" }]}
        href="/hello"
        links={[{ label: "Read", href: "/read" }]}
      />,
    );
    expect(screen.getByRole("heading", { level: 4 })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Hello" })).toHaveAttribute(
      "href",
      "/hello",
    );
    expect(screen.getByRole("link", { name: "Read" })).toHaveClass("button");
    expect(screen.getByAltText("Photo")).toBeInTheDocument();
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByText("News")).toBeInTheDocument();
    expect(screen.getByText("Aug 19, 2026")).toBeInTheDocument();
    expect(screen.getByText("Ann Lee")).toBeInTheDocument();
    expect(screen.getByText("Copy")).toBeInTheDocument();
  });
});
