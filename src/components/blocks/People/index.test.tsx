import { render, screen } from "@testing-library/react";
import People from "./index";

describe("People", () => {
  it("renders each person under the heading", () => {
    render(
      <People heading="Team" items={[{ name: "Ann Lee" }, { name: "Bob Ray" }]} />,
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Team");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });
});
