import { render, screen } from "@testing-library/react";
import Person from "./index";

describe("Person", () => {
  it("shows initials without an image", () => {
    render(<Person name="Ann Lee" />);
    expect(screen.getByRole("heading", { name: "Ann Lee" })).toBeInTheDocument();
    expect(screen.getByText("AL")).toBeInTheDocument();
  });

  it("shows the image, role and social links", () => {
    render(
      <Person
        name="Ann Lee"
        title="Designer"
        company="Acme"
        image={{ src: "/ann.jpg", alt: "Ann Lee" }}
        socials={[
          { label: "Ann on GitHub", href: "https://github.com", icon: <svg /> },
        ]}
      />,
    );
    expect(screen.getByAltText("Ann Lee")).toBeInTheDocument();
    expect(screen.getByText("Designer @ Acme")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ann on GitHub" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("AL")).not.toBeInTheDocument();
  });
});
