import { render, screen } from "@testing-library/react";
import Map from "./index";

describe("Map", () => {
  it("renders a titled map and a directions link", () => {
    render(<Map lat={38} lng={-87} label="the office" />);
    expect(screen.getByTitle("Map of the office")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Get directions to the office" }),
    ).toBeInTheDocument();
  });
});
