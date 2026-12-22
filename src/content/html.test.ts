import { cleanHtml, cleanUrl, getPlainText } from "./html";

describe("cleanUrl", () => {
  it.each(["https://a.com", "/blog", "#top", "mailto:a@b.co", "tel:555"])(
    "keeps %s",
    (url) => expect(cleanUrl(url)).toBe(url),
  );

  it("adds https to a bare web address", () => {
    expect(cleanUrl("example.com/page")).toBe("https://example.com/page");
  });

  it.each([
    "javascript:alert(1)",
    " JaVaScRiPt:alert(1)",
    "data:text/html,x",
    5,
  ])("drops %s", (url) => expect(cleanUrl(url)).toBe(""));
});

describe("cleanHtml", () => {
  it("keeps simple formatting and renames old tags", () => {
    expect(cleanHtml("<div><b>Hi</b> <i>there</i><br></div>")).toBe(
      "<p><strong>Hi</strong> <em>there</em><br></p>",
    );
  });

  it("drops scripts, styles, comments and attributes", () => {
    expect(
      cleanHtml(
        '<p style="color:red" onclick="x()">A<script>alert(1)</script><!-- b --><span>C</span></p>',
      ),
    ).toBe("<p>AC</p>");
    expect(cleanHtml('<img src=x onerror="alert(1)">Hi')).toBe("Hi");
  });

  it("escapes loose symbols without breaking entities", () => {
    expect(cleanHtml("1 < 2 & 3 &amp; 4&nbsp;")).toBe(
      "1 &lt; 2 &amp; 3 &amp; 4&nbsp;",
    );
  });

  it("closes tags left open", () => {
    expect(cleanHtml("<ul><li>One")).toBe("<ul><li>One</li></ul>");
    expect(cleanHtml("Hi</p>")).toBe("Hi");
  });

  it("cleans links and opens other sites in a new tab", () => {
    expect(cleanHtml('<a href="javascript:alert(1)">x</a>')).toBe(
      '<a href="">x</a>',
    );
    expect(cleanHtml("<a href='https://a.com/\"><b>'>x</a>")).toBe(
      '<a href="https://a.com/&quot;&gt;&lt;b&gt;" target="_blank" rel="noopener noreferrer">x</a>',
    );
  });

  it("keeps smaller headings", () => {
    expect(cleanHtml('<h3 class="x">Hi</h3>')).toBe("<h3>Hi</h3>");
  });

  it("keeps pictures from this site, and only what they need", () => {
    expect(
      cleanHtml(
        `<p><img onerror="x()" style="top:0" width="900" height="500" src="/api/photos/a.webp" alt='A "big" <dog>'></p>`,
      ),
    ).toBe(
      '<p><img src="/api/photos/a.webp" alt="A &quot;big&quot; &lt;dog&gt;" width="900" height="500" loading="lazy"></p>',
    );
    expect(cleanHtml('<img src="/a.png" width="1;x">')).toBe(
      '<img src="/a.png" alt="" loading="lazy">',
    );
  });

  it.each([
    "https://a.com/x.png",
    "//a.com/x.png",
    "data:image/png;x",
    "x.png",
  ])("drops a picture from %s", (src) =>
    expect(cleanHtml(`<img src="${src}">Hi</img>`)).toBe("Hi"),
  );

  it("gives the same answer when cleaned twice", () => {
    const once = cleanHtml(
      '<div>A & B <a href="https://a.com?x=1&y=2">c</a><img src="/a.png" alt="A & \'B\'">',
    );
    expect(cleanHtml(once)).toBe(once);
  });
});

it("gets plain words from HTML", () => {
  expect(getPlainText("<p>A&nbsp;&amp;</p><p>B</p>")).toBe("A & B");
});
