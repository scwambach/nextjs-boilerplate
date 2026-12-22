import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SiteHeader from "./index";

jest.mock("next/navigation", () => ({ usePathname: () => "/blog" }));

const menu = [
  { label: "Blog", href: "/blog" },
  { label: "About", items: [{ label: "Team", href: "#team" }] },
  { label: "Shop", href: "/shop", items: [{ label: "Hats", href: "#hats" }] },
];

const setUp = () => {
  render(
    <>
      <SiteHeader siteName="My site" menu={menu} />
      <button>After</button>
    </>,
  );
  return userEvent.setup();
};

describe("SiteHeader", () => {
  it("links the name home and marks the current page", () => {
    setUp();
    expect(screen.getByRole("link", { name: "My site" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Blog" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Shop" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("shows a logo in place of the name", () => {
    render(
      <SiteHeader
        siteName="My site"
        logo={{ src: "/images/a.png", alt: "", width: 10, height: 10 }}
        menu={[]}
      />,
    );
    expect(screen.getByRole("img", { name: "My site" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("adds a second logo for dark mode", () => {
    const logo = { src: "/images/a.png", alt: "", width: 10, height: 10 };
    render(
      <SiteHeader siteName="My site" logo={logo} darkLogo={logo} menu={[]} />,
    );
    const [light, dark] = screen.getAllByRole("img", { name: "My site" });
    expect(light).toHaveClass("site-logo-light");
    expect(dark).toHaveClass("site-logo-dark");
  });

  it("opens a dropdown, and closes it with Escape", async () => {
    const user = setUp();
    const toggle = screen.getByRole("button", { name: "About" });
    expect(screen.getByText("Team")).not.toBeVisible();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Team" })).toBeVisible();

    await user.tab();
    await user.keyboard("{Escape}");
    expect(screen.getByText("Team")).not.toBeVisible();
    expect(toggle).toHaveFocus();
  });

  it("closes a dropdown when you leave it or follow a link", async () => {
    const user = setUp();
    const toggle = screen.getByRole("button", { name: "More in Shop" });
    await user.click(toggle);
    await user.click(screen.getByRole("button", { name: "After" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    await user.click(screen.getByRole("link", { name: "Hats" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("opens and closes the small-screen menu", async () => {
    const user = setUp();
    const toggle = screen.getByRole("button", { name: "Menu" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
