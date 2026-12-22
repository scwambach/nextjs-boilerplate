import {
  addPicture,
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
