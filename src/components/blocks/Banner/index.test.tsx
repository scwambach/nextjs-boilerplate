import { render, screen } from "@testing-library/react";
import Banner from "./index";

const photo = { src: "/photo.jpg", alt: "Photo" };

describe("Banner", () => {
  it("renders a heading on the default color", () => {
    const { container } = render(<Banner heading="Welcome" />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Welcome" }),
    ).toBeInTheDocument();
    expect(container.querySelector("section")).toHaveClass("block-primary");
  });

  it("renders every optional part", () => {
    render(
      <Banner
        heading="Welcome"
        headingLevel={1}
        subheading="Sub"
        message="Message"
        crumbs={{ items: [{ label: "Home", href: "/" }], current: "Here" }}
        tags={[{ label: "News" }]}
        date="2026-08-19"
        authors={[{ name: "Ann Lee" }]}
        links={[{ label: "Start", href: "/start" }]}
        foregroundImage={photo}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Sub")).toBeInTheDocument();
    expect(screen.getByText("Message")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByText("News")).toBeInTheDocument();
    expect(screen.getByText("Aug 19, 2026")).toBeInTheDocument();
    expect(screen.getByText("Ann Lee")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start" })).toBeInTheDocument();
    expect(screen.getByAltText("Photo")).toBeInTheDocument();
  });

  it("uses the image instead of the color", () => {
    const { container } = render(
      <Banner heading="Welcome" backgroundImage={photo} />,
    );
    expect(container.querySelector("section")).toHaveClass("banner-media");
    expect(container.querySelector("section")).not.toHaveClass("block-primary");
    expect(screen.getByAltText("Photo")).toHaveClass("image-cover");
  });

  it("puts the background inside the box when contained", () => {
    const { container } = render(
      <Banner heading="Welcome" backgroundImage={photo} contained />,
    );
    expect(container.querySelector("section")).toHaveClass("banner-contained");
    expect(container.querySelector(".banner-inner")).toContainElement(
      screen.getByAltText("Photo"),
    );
  });

  it("plays a background video", () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    const { container } = render(
      <Banner heading="Welcome" backgroundVideo="/bg.mp4" />,
    );
    expect(container.querySelector("video")).toBeInTheDocument();
  });
});
