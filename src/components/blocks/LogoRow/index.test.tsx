import { render, screen } from "@testing-library/react";
import LogoRow from "./index";

describe("LogoRow", () => {
  it("renders each logo", () => {
    render(
      <LogoRow
        items={[
          { src: "/a.svg", alt: "Acme" },
          { src: "/b.svg", alt: "Bolt" },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByAltText("Acme")).toBeInTheDocument();
    expect(screen.getByAltText("Bolt")).toBeInTheDocument();
  });
});
