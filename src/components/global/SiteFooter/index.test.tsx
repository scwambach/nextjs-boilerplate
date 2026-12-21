import { render, screen } from "@testing-library/react";
import SiteFooter from "./index";

describe("SiteFooter", () => {
  it("shows menus, social links and small print", () => {
    render(
      <SiteFooter
        siteName="My site"
        text="About us"
        menus={[{ heading: "Explore", links: [{ label: "Blog", href: "/b" }] }]}
        socials={[{ label: "GitHub", href: "https://github.com", icon: "*" }]}
        copyright="Made here"
      />,
    );
    expect(
      screen.getByRole("navigation", { name: "Explore" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Blog" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "GitHub" })).toBeInTheDocument();
    expect(screen.getByText(/My site/)).toHaveTextContent(
      `© ${new Date().getFullYear()} My site. Made here`,
    );
  });

  it("works with nothing filled in", () => {
    render(<SiteFooter siteName="My site" menus={[]} socials={[]} />);
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
