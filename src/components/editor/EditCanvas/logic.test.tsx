import { findClickedPath, findElement, measure } from "./logic";

const setUp = () => {
  document.body.innerHTML = `
    <div id="root">
      <span data-edit-path="p.0" data-edit-kind="block"><section id="one">
        <h2><span data-edit-path="p.0.props.heading" id="heading">A</span></h2>
        <ul>
          <li id="card"><i id="gap"></i>
            <b data-edit-path="p.0.props.items.0.title">B</b>
            <b data-edit-path="p.0.props.items.0.text">C</b></li>
          <li id="single"><b data-edit-path="p.0.props.items.1.title">D</b></li>
        </ul>
      </section></span>
      <p id="outside"></p>
    </div>`;
  return document.getElementById("root") as HTMLElement;
};
const get = (id: string) => document.getElementById(id) as HTMLElement;

describe("findClickedPath", () => {
  it("finds a field, an item, a block, or nothing", () => {
    const root = setUp();
    expect(findClickedPath(get("heading"), root)).toBe("p.0.props.heading");
    expect(findClickedPath(get("gap"), root)).toBe("p.0.props.items.0");
    expect(findClickedPath(get("single"), root)).toBe("p.0.props.items.1");
    expect(findClickedPath(get("outside"), root)).toBeNull();
  });
});

it("looks past a site-wide list to the block around it", () => {
  document.body.innerHTML = `
    <div id="root"><span data-edit-path="p.0"><ul id="list">
      <li data-edit-path="events.0.title"></li>
      <li data-edit-path="events.1.title"></li>
    </ul></span></div>`;
  expect(findClickedPath(get("list"), get("root"))).toBe("p.0");
});

describe("findElement", () => {
  it("finds the box around an item", () => {
    const root = setUp();
    expect(findElement(root, "p.0.props.items.0")).toBe(get("card"));
    expect(findElement(root, "p.0")?.contains(get("one"))).toBe(true);
    expect(findElement(root, "p.9")).toBeNull();
  });
});

it("measures a block through wrappers that have no box", () => {
  document.body.innerHTML =
    '<span id="mark" style="display: contents"><style></style><div style="display: contents"><section></section></div></span>';
  const box = { width: 3, height: 4 } as DOMRect;
  const section = document.querySelector("section") as Element;
  section.getBoundingClientRect = () => box;
  expect(measure(document.getElementById("mark") as Element)).toBe(box);
});
