import { render, screen } from "@testing-library/react";
import Timeline from "./index";

describe("Timeline", () => {
  it("renders each event in order", () => {
    render(
      <Timeline
        heading="History"
        items={[
          {
            title: "Founded",
            date: "2020-01-05",
            description: "Day one",
            image: { src: "/a.jpg", alt: "Office" },
          },
          { title: "Launched", date: "2021-03-01" },
        ]}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("Jan 05, 2020");
    expect(items[0]).toHaveTextContent("Day one");
    expect(items[1]).toHaveTextContent("Launched");
    expect(screen.getByAltText("Office")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });
});
