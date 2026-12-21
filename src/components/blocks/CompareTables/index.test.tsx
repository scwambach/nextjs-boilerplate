import { render, screen } from "@testing-library/react";
import CompareTables from "./index";

describe("CompareTables", () => {
  it("renders each table under the heading", () => {
    const { container } = render(
      <CompareTables
        heading="Plans"
        items={[
          { heading: "Free", items: ["One"] },
          { heading: "Pro", items: ["Two"] },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Plans",
    );
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(container.querySelector(".grid")).toHaveClass("grid-2");
  });
});
