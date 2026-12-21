import { render, screen } from "@testing-library/react";
import ButtonRow from "./index";

describe("ButtonRow", () => {
  it("renders the heading and each button", () => {
    render(
      <ButtonRow
        heading="Next steps"
        items={[{ label: "Go", href: "/go" }, { label: "Stop" }]}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Next steps" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
  });
});
