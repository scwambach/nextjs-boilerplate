import { render, screen } from "@testing-library/react";
import { getCrumbs } from "@/components/editor/logic";
import { EditContext } from "@/components/utility/Editable/context";
import { DEFAULT_CONTENT } from "@/content/defaults";
import { getAt } from "@/content/path";
import SiteFrame from "./index";

const tools = {
  renderText: (path: string, value: string) => (
    <span data-edit-path={path} data-value={value} />
  ),
  renderHtml: (path: string, html: string) => (
    <div data-edit-path={path} data-value={html} />
  ),
};

describe("SiteFrame", () => {
  it("puts the header and footer around the page", () => {
    render(<SiteFrame site={DEFAULT_CONTENT.site}>Page</SiteFrame>);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Page");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("works with empty sections", () => {
    render(
      <SiteFrame site={{ settings: {}, header: {}, footer: {} }}>
        Page
      </SiteFrame>,
    );
    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("links every clickable part to where it is saved", () => {
    const { container } = render(
      <EditContext value={tools}>
        <SiteFrame site={DEFAULT_CONTENT.site}>Page</SiteFrame>
      </EditContext>,
    );
    const marks = [
      ...container.querySelectorAll<HTMLElement>("[data-edit-path]"),
    ];
    expect(marks.length).toBeGreaterThan(12);
    for (const { dataset } of marks) {
      const path = dataset.editPath ?? "";
      const value = getAt(DEFAULT_CONTENT, path);
      expect({ path, found: value !== undefined }).toEqual({
        path,
        found: true,
      });
      expect(getCrumbs(DEFAULT_CONTENT, path)).not.toHaveLength(0);
      if (dataset.value !== undefined) expect(value).toBe(dataset.value);
    }
  });
});
