import { render, screen } from "@testing-library/react";
import LogoBanner from "./index";

describe("LogoBanner", () => {
  it("renders the logo over the background", () => {
    render(
      <LogoBanner
        backgroundImage={{ src: "/bg.jpg", alt: "Forest" }}
        logo={{ src: "/logo.svg", alt: "Acme" }}
      />,
    );
    expect(screen.getByAltText("Forest")).toHaveClass("image-cover");
    expect(screen.getByAltText("Acme")).toBeInTheDocument();
  });
});
