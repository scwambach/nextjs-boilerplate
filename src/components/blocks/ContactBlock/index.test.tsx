import { render, screen } from "@testing-library/react";
import ContactBlock from "./index";

describe("ContactBlock", () => {
  it("renders the contact details and map", () => {
    render(
      <ContactBlock
        heading="Contact"
        address={{ street: "1 Main St", city: "Town", state: "IN", zip: "1" }}
        phone="812-555-0100"
        email="hi@example.com"
        hours={[{ days: "Mon", hours: "9 - 5" }]}
        map={{ lat: 38, lng: -87, label: "the office" }}
      />,
    );
    expect(
      screen.getByRole("link", { name: "1 Main St, Town, IN 1" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "812-555-0100" })).toHaveAttribute(
      "href",
      "tel:8125550100",
    );
    expect(screen.getByRole("link", { name: "hi@example.com" })).toHaveAttribute(
      "href",
      "mailto:hi@example.com",
    );
    expect(screen.getByText("Mon:")).toBeInTheDocument();
    expect(screen.getByTitle("Map of the office")).toBeInTheDocument();
  });

  it("skips missing details", () => {
    render(<ContactBlock email="hi@example.com" />);
    expect(screen.getAllByRole("term")).toHaveLength(1);
    expect(screen.queryByTitle(/Map/)).not.toBeInTheDocument();
  });
});
