import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Cards from "./index";

const items = Array.from({ length: 5 }, (_, index) => ({
  title: `Card ${index + 1}`,
}));

describe("Cards", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("shows every card with nested heading levels", () => {
    render(<Cards heading="News" items={items} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("News");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(5);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("moves between pages", async () => {
    render(<Cards items={items} paginated itemsPerPage={2} />);
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Card 3")).toBeInTheDocument();
    expect(window.location.search).toBe("?page=2");

    await userEvent.click(screen.getByRole("button", { name: "Go to page 3" }));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Go to page 3" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Previous page" }),
    );
    expect(screen.getByText("Card 4")).toBeInTheDocument();
  });

  it("opens on the page in the address", () => {
    window.history.replaceState(null, "", "/?list=2");
    render(
      <Cards items={items} paginated itemsPerPage={4} pageParam="list" />,
    );
    expect(screen.getByText("Card 5")).toBeInTheDocument();
  });

  it("shows a message when empty, and a button", () => {
    render(<Cards items={[]} button={{ label: "All", href: "/all" }} />);
    expect(screen.getByText("There is nothing to show yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All" })).toBeInTheDocument();
  });
});
