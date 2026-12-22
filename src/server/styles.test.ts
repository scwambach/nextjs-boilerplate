/** @jest-environment node */
import { DEFAULT_CONTENT } from "@/content/defaults";
import { compileContent, compileScss } from "./styles";

const getCss = (source: string) =>
  compileScss(source).css?.replace(/\s+/g, " ").trim();

describe("compileScss", () => {
  it("styles the block and what is inside it", () => {
    expect(getCss("color: red; h2 { top: 0; }")).toBe(
      "custom-css-block { color: red; } custom-css-block h2 { top: 0; }",
    );
  });

  it("knows variables, mixins, nesting and modules", () => {
    const source = `
      @use "sass:math";
      $size: 4px;
      @mixin big { width: math.div($size, 2); }
      // it's a comment with a }
      .card { @include big; &:hover { background: url(https://a.com/x.png); } }`;
    expect(getCss(source)).toBe(
      "custom-css-block .card { width: 2px; } custom-css-block .card:hover { background: url(https://a.com/x.png); }",
    );
  });

  it("keeps animations and screen sizes", () => {
    expect(getCss("@media (width < 9px) { top: 0; }")).toBe(
      "@media (width < 9px) { custom-css-block { top: 0; } }",
    );
    expect(getCss("@keyframes spin { to { rotate: 1turn; } }")).toBe(
      "@keyframes spin { to { rotate: 1turn; } }",
    );
  });

  it.each([
    ["h2 { color: red;", /} is missing/],
    ["} body { color: red;", /extra }/],
    ["@import 'x';", /@import/],
    ["@at-root body { top: 0; }", /@at-root/],
    ['a::after { content: "</style>"; }', /Only use SCSS/],
    ["top: 0;\ncolor: $nope;", /^Line 2: Undefined variable/],
    ['@use "../package.json";', /^Line 1/],
  ])("explains %s", (source, problem) => {
    const result = compileScss(source);
    expect(result.css).toBeUndefined();
    expect(result.problem).toMatch(problem);
  });
});

it("adds finished CSS everywhere there is SCSS", () => {
  const { site, pages } = DEFAULT_CONTENT;
  const [first, second] = pages[0].blocks;
  const result = compileContent({
    ...DEFAULT_CONTENT,
    site: { ...site, header: { css: "top: 0;" } },
    pages: [
      {
        ...pages[0],
        blocks: [
          { ...first, props: { css: "h2 {" } },
          { ...second, props: { heading: "Hi", compiledCss: "old" } },
        ],
      },
    ],
  });
  expect(result.site.header.compiledCss).toMatch("custom-css-block");
  expect(result.site.footer).toEqual(site.footer);
  expect(result.pages[0].blocks[0].props.compiledCss).toBe("");
  expect(result.pages[0].blocks[1].props).toEqual({ heading: "Hi" });
});
