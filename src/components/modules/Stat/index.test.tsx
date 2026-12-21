import { render, screen } from "@testing-library/react";
import Stat from "./index";

describe("Stat", () => {
  it("renders the title and formatted value", () => {
    render(<Stat title="Users" value={1200} />);
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("1,200")).toBeInTheDocument();
  });

  it("renders the optional parts", () => {
    const { container } = render(
      <Stat
        title="Speed"
        value={12}
        prefix="~"
        suffix="ms"
        subtitle="Average"
        icon={<svg data-testid="icon" />}
        tags={["Fast"]}
        variant="tertiary"
      />,
    );
    expect(container.querySelector(".stat-value")).toHaveTextContent("~12ms");
    expect(container.firstChild).toHaveClass("stat-tertiary");
    expect(screen.getByText("Average")).toBeInTheDocument();
    expect(screen.getByText("Fast")).toBeInTheDocument();
    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });
});
