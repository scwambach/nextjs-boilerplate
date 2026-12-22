import { render, screen } from "@testing-library/react";
import ImageObject from "./index";

const imported = { src: "/photo.jpg", width: 40, height: 30 };

describe("ImageObject", () => {
  it("renders an imported image at its own size", () => {
    render(<ImageObject src={imported} alt="Photo" />);
    expect(screen.getByAltText("Photo")).toHaveAttribute("width", "40");
  });

  it("covers its parent", () => {
    render(<ImageObject src={imported} alt="Photo" cover />);
    expect(screen.getByAltText("Photo")).toHaveClass("image-cover");
  });

  it("falls back to a plain image when the size is unknown", () => {
    render(<ImageObject src="https://example.com/a.jpg" alt="Remote" />);
    expect(screen.getByAltText("Remote")).toHaveAttribute(
      "src",
      "https://example.com/a.jpg",
    );
  });
});
