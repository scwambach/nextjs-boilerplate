import { getCssProblem, getScopedCss } from "./logic";

describe("getCssProblem", () => {
  it.each([
    "padding: 4rem;",
    "h2 { color: red; &:hover { color: blue; } }",
    '/* } it\'s fine */ a::after { content: "}"; }',
    "a::after { content: '\\'}'; }",
    '@media (width < 600px) { a[href="x"] { color: red } }',
  ])("allows %s", (css) => expect(getCssProblem(css)).toBeNull());

  it.each([
    ["h2 { color: red;", /} is missing/],
    ["} body { color: red;", /extra }/],
    ["h2 { width: calc(1px; }", /extra }/],
    ["/* oops", /comment/],
    ['a { content: "x; }', /quote/],
    ["</style><script>", /HTML/],
    ["@import url(x.css);", /@import/],
  ])("stops %s", (css, problem) => expect(getCssProblem(css)).toMatch(problem));
});

it("keeps CSS inside its block", () => {
  expect(getScopedCss("a", "color: red;")).toMatch(
    /^:is\(\[data-custom-css="a"\].*\{\ncolor: red;\n\}$/,
  );
  expect(getScopedCss("a", " ")).toBeNull();
  expect(getScopedCss("a", "} body {")).toBeNull();
  expect(getScopedCss("a")).toBeNull();
});
