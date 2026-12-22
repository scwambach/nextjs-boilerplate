import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Gallery from "./index";

const items = [
  { src: "/a.jpg", alt: "Lake" },
  { src: "/b.jpg", alt: "Hill" },
];

describe("Gallery", () => {
  it("opens an image, moves with buttons and keys, and returns focus", async () => {
    render(<Gallery items={items} />);
    const trigger = screen.getByRole("button", { name: "View image 1: Lake" });
    await userEvent.click(trigger);

    expect(
      screen.getByRole("dialog", { name: "Image 1 of 2" }),
    ).toBeInTheDocument();
    expect(screen.getByAltText("Lake")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByAltText("Hill")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByAltText("Hill")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("hides the buttons for a single image", async () => {
    render(<Gallery items={[items[0]]} />);
    await userEvent.click(screen.getByRole("button"));
    expect(
      screen.queryByRole("button", { name: "Next" }),
    ).not.toBeInTheDocument();
  });
});
