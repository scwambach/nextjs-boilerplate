import { render, screen } from "@testing-library/react";
import Events from "./index";

describe("Events", () => {
  it("lists each event under the heading", () => {
    render(
      <Events
        heading="Shows"
        items={[
          { title: "One", date: "2026-08-19", startTime: "19:00" },
          { title: "Two", date: "2026-08-20", startTime: "19:00" },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Shows",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });
});
