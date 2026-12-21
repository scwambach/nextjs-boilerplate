import { render, screen } from "@testing-library/react";
import { getCrumbs } from "@/components/editor/logic";
import { EditContext } from "@/components/utility/Editable/context";
import { DEFAULT_CONTENT } from "@/content/defaults";
import { getAt, splitPath } from "@/content/path";
import { BLOCK_TYPES, BLOCKS } from "@/content/schema";
import type { Data, SiteContent } from "@/content/types";
import PageView from "./index";

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({
    matches: false,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
});

const tools = {
  renderText: (path: string, value: string) => (
    <span data-edit-path={path} data-value={value} />
  ),
  renderHtml: (path: string, html: string) => (
    <div data-edit-path={path} data-value={html} />
  ),
};

/** One page holding a new block of every kind */
const starterContent: SiteContent = {
  ...DEFAULT_CONTENT,
  pages: [
    {
      id: "all",
      title: "All",
      slug: "all",
      blocks: BLOCK_TYPES.map((type) => ({
        id: type,
        type,
        props: BLOCKS[type].starter as Data,
      })),
    },
  ],
};

describe("PageView", () => {
  it("shows a page with one main heading", () => {
    render(<PageView collection="pages" index={0} content={DEFAULT_CONTENT} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(document.querySelector("[data-edit-path]")).toBeNull();
  });

  it("shows a post with its writer and a way back", () => {
    render(<PageView collection="posts" index={0} content={DEFAULT_CONTENT} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Welcome to the blog" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Blog" })).toHaveAttribute(
      "href",
      "/blog",
    );
  });

  it.each([
    ["the sample blocks page", DEFAULT_CONTENT, "pages", 0],
    ["the blog page", DEFAULT_CONTENT, "pages", 1],
    ["a post", DEFAULT_CONTENT, "posts", 0],
    ["new blocks", starterContent, "pages", 0],
  ] as const)(
    "links every clickable part of %s to a real field",
    (_name, content, collection, index) => {
      const { container } = render(
        <EditContext value={tools}>
          <PageView collection={collection} index={index} content={content} />
        </EditContext>,
      );
      const marks = [
        ...container.querySelectorAll<HTMLElement>("[data-edit-path]"),
      ];
      expect(marks.length).toBeGreaterThan(5);

      for (const { dataset } of marks) {
        const path = dataset.editPath ?? "";
        const crumb = getCrumbs(content, path).at(-1);
        const rest = path.slice((crumb?.dataPath.length ?? 0) + 1).split(".");
        const isKnown =
          crumb?.path === path ||
          crumb?.fields.some(({ name }) => name === rest[0]);
        expect({ path, isKnown }).toEqual({ path, isKnown: true });

        // What shows on the page is exactly what is saved there
        if (dataset.value !== undefined) {
          expect({ path, value: getAt(content, path) }).toEqual({
            path,
            value: dataset.value,
          });
        }
        expect(getAt(content, splitPath(path).list)).toBeDefined();
      }
    },
  );
});
