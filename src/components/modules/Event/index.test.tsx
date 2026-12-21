import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Event from "./index";

const base = { title: "Show", date: "2026-08-19", startTime: "19:00" };

describe("Event", () => {
  it("renders the title, date and time", () => {
    render(<Event {...base} />);
    expect(screen.getByRole("heading", { name: "Show" })).toBeInTheDocument();
    expect(screen.getByText("Aug")).toBeInTheDocument();
    expect(screen.getByText("19")).toBeInTheDocument();
    expect(screen.getByText("Starts at 7:00 PM")).toBeInTheDocument();
  });

  it("shows an unreadable date as written", () => {
    render(<Event {...base} date="Soon" />);
    expect(screen.getByText("Soon")).toBeInTheDocument();
  });

  it("renders location, doors and links", () => {
    render(
      <Event
        {...base}
        endTime="21:00"
        doorsOpenTime="18:30"
        location={{ name: "The Hall", address: "1 Main St" }}
        links={[{ label: "Tickets", href: "/tickets" }]}
      />,
    );
    expect(screen.getByText("7:00 PM - 9:00 PM")).toBeInTheDocument();
    expect(screen.getByText("Doors open at 6:30 PM")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "1 Main St" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tickets" })).toBeInTheDocument();
  });

  it("opens the poster and returns focus when closed", async () => {
    render(<Event {...base} poster={{ src: "/p.jpg", alt: "Show poster" }} />);
    const trigger = screen.getByRole("button", { name: "View poster for Show" });
    await userEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByAltText("Show poster")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
