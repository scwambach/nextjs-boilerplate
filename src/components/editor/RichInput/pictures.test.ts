import {
  addPicture,
  cropPicture,
  describePicture,
  getCursorIndex,
  getPictures,
  removePicture,
} from "./pictures";

const image = { src: "/images/a.webp", alt: "", width: 9, height: 5 };
const IMG =
  '<img src="/images/a.webp" alt="" width="9" height="5" loading="lazy">';

describe("addPicture", () => {
  it("goes after the paragraph with the cursor, or at the end", () => {
    const html = "<p>One</p><h3>Two</h3>";
    expect(addPicture(html, image, 0)).toBe(
      `<p>One</p><p>${IMG}</p><h3>Two</h3>`,
    );
    expect(addPicture(html, image, null)).toBe(`${html}<p>${IMG}</p>`);
    expect(addPicture("", image, null)).toBe(`<p>${IMG}</p>`);
  });

  it("uses up an empty line, but never another picture", () => {
    expect(addPicture("<p><br></p><p>Two</p>", image, 0)).toBe(
      `<p>${IMG}</p><p>Two</p>`,
    );
    expect(addPicture(`<p>${IMG}</p>`, image, 0)).toBe(
      `<p>${IMG}</p><p>${IMG}</p>`,
    );
  });
});

it("describes and removes one picture", () => {
  const html = `<p>${IMG}</p><p>Hi ${IMG}</p>`;
  const described = describePicture(html, 1, 'My "dog" & cat');
  expect(getPictures(described).map(({ alt }) => alt)).toEqual([
    "",
    'My "dog" & cat',
  ]);
  expect(removePicture(html, 0)).toBe(`<p>Hi ${IMG}</p>`);
  expect(removePicture(html, 1)).toBe(`<p>${IMG}</p><p>Hi </p>`);
});

it("finds the cursor in these words only", () => {
  document.body.innerHTML =
    '<div class="inline-html" data-edit-path="a.text"><p>One</p><p>T<b>wo</b></p></div><p id="other">x</p>';
  const select = (selector: string) =>
    document
      .getSelection()
      ?.collapse(document.querySelector(selector)!.firstChild);

  select("b");
  expect(getCursorIndex("a.text", null)).toBe(1);
  expect(getCursorIndex("b.text", null)).toBeNull();
  expect(getCursorIndex("b.text", document.body)).toBe(1);
  select("#other");
  expect(getCursorIndex("a.text", null)).toBeNull();
});

describe("cropPicture", () => {
  it("swaps in a cropped copy, and can go back", () => {
    const html = '<p><img src="/images/a.jpg" alt="A"></p>';
    const crop = { top: 0.1, right: 0, bottom: 0, left: 0.25 };
    const cropped = cropPicture(html, 0, {
      src: "/api/photos/b.jpg",
      alt: "A",
      width: 30,
      height: 20,
      original: "/images/a.jpg",
      crop,
    });
    expect(cropped).toContain('src="/api/photos/b.jpg"');
    expect(getPictures(cropped)).toEqual([
      {
        src: "/api/photos/b.jpg",
        alt: "A",
        original: "/images/a.jpg",
        crop,
      },
    ]);
    const back = cropPicture(cropped, 0, {
      src: "/images/a.jpg",
      alt: "A",
      width: 40,
      height: 30,
    });
    expect(back).not.toContain("data-");
  });
});
