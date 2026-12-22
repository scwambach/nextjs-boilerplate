import { render, screen } from "@testing-library/react";
import River from "./index";

const items = [
  {
    title: "One",
    description: "First",
    image: { src: "/a.jpg", alt: "Lake" },
    links: [{ label: "More", href: "/more" }],
  },
  { title: "Two", description: "Second", videoUrl: "/b.mp4" },
];

const getRow = (title: string) =>
  screen.getByRole("heading", { name: title }).closest(".river-row");

describe("River", () => {
  it("renders images, videos, copy and links on alternating sides", () => {
    render(<River heading="How it works" items={items} />);
    expect(screen.getByAltText("Lake")).toBeInTheDocument();
    expect(screen.getByLabelText("Two").tagName).toBe("VIDEO");
    expect(screen.getByRole("link", { name: "More" })).toBeInTheDocument();
    expect(getRow("One")).not.toHaveClass("river-row-reverse");
    expect(getRow("Two")).toHaveClass("river-row-reverse");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });

  it("can start on the other side", () => {
    render(<River items={items} reverse />);
    expect(getRow("One")).toHaveClass("river-row-reverse");
    expect(getRow("Two")).not.toHaveClass("river-row-reverse");
  });
});
