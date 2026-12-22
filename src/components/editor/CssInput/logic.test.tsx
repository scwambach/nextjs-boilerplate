import { addRule, getPartNames } from "./logic";

it("lists the class names in one block", () => {
  document.body.innerHTML = `
    <div id="page">
      <span class="editable-mark" data-edit-path="pages.0.blocks.0">
        <section class="block"><h2 class="title inline-text">A</h2>
        <h3 class="title">B</h3></section>
      </span>
      <span class="editable-mark" data-edit-path="pages.0.blocks.1">
        <p class="other">C</p>
      </span>
    </div>`;
  const page = document.getElementById("page") as Element;
  expect(getPartNames(page, "pages.0.blocks.0.props.css")).toEqual([
    "block",
    "title",
  ]);
  expect(getPartNames(page, "site.header.css")).toEqual([]);
});

it("adds a rule and puts the cursor inside it", () => {
  const { css, cursor } = addRule("color: red;\n", "card");
  expect(css).toBe("color: red;\n\n.card {\n  \n}\n");
  expect(css.slice(cursor)).toBe("\n}\n");
  expect(addRule("", "card").css).toBe(".card {\n  \n}\n");
});
