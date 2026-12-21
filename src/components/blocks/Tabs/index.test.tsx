import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Tabs from "./index";

const items = [
  { label: "One", content: "First panel" },
  { label: "Two", content: "Second panel" },
];

describe("Tabs", () => {
  it("shows the first panel, then the clicked one", async () => {
    render(<Tabs heading="Details" items={items} />);
    expect(screen.getByRole("tablist", { name: "Details" })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel", { name: "One" })).toHaveTextContent(
      "First panel",
    );
    expect(screen.getByText("Second panel")).not.toBeVisible();

    await userEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(screen.getByRole("tabpanel", { name: "Two" })).toBeVisible();
    expect(screen.getByText("First panel")).not.toBeVisible();
  });

  it("moves with the arrow keys", async () => {
    render(<Tabs items={items} />);
    await userEvent.click(screen.getByRole("tab", { name: "One" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.keyboard("a");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
  });
});
