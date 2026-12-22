import type { EditorView } from "@codemirror/view";
import { act, fireEvent, render, screen } from "@testing-library/react";
import CodeEditor, { type CodeEditorProps } from "./index";

let view: EditorView;
const onChange = jest.fn();

const getEditor = (props: Partial<CodeEditorProps>) => (
  <CodeEditor
    label="SCSS"
    value=""
    onChange={onChange}
    getParts={() => []}
    onReady={(ready) => {
      if (ready) view = ready;
    }}
    {...props}
  />
);

beforeEach(() => onChange.mockClear());

it("reports typing, but not changes from outside", () => {
  const { rerender } = render(getEditor({ value: "top: 0;" }));
  const box = screen.getByRole("textbox", { name: "SCSS" });
  expect(box).toHaveTextContent("top: 0;");

  act(() => view.dispatch({ changes: { from: 0, insert: "/* Hi */ " } }));
  expect(onChange).toHaveBeenCalledWith("/* Hi */ top: 0;");

  onChange.mockClear();
  rerender(getEditor({ value: "left: 0;", isInvalid: true }));
  expect(box).toHaveTextContent("left: 0;");
  expect(box).toBeInvalid();
  expect(onChange).not.toHaveBeenCalled();
});

it("colors the words", () => {
  const { container } = render(
    getEditor({ value: "$gold: #fc0;\nh2 { color: $gold; } // Hi" }),
  );
  expect(container.querySelector(".tok-comment")).toHaveTextContent("// Hi");
  expect(container.querySelector(".tok-propertyName")).toHaveTextContent(
    "color",
  );
});

it("changes the number at the cursor with the arrow keys", () => {
  render(getEditor({ value: "top: 10px;" }));
  const box = screen.getByRole("textbox", { name: "SCSS" });
  act(() => view.dispatch({ selection: { anchor: 6 } }));

  fireEvent.keyDown(box, { key: "ArrowUp" });
  expect(onChange).toHaveBeenLastCalledWith("top: 11px;");
  fireEvent.keyDown(box, { key: "ArrowDown", shiftKey: true });
  expect(onChange).toHaveBeenLastCalledWith("top: 1px;");
  fireEvent.keyDown(box, { key: "ArrowUp", altKey: true });
  expect(onChange).toHaveBeenLastCalledWith("top: 1.1px;");
});
