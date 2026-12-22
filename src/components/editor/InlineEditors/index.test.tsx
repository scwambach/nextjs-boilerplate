import { fireEvent, render, screen } from "@testing-library/react";
import { InlineHtml, InlineText } from "./index";

describe("InlineText", () => {
  it("saves as you type, but waits to save an empty field", () => {
    const onChange = jest.fn();
    render(<InlineText path="a.title" value="Hello" onChange={onChange} />);
    const box = screen.getByRole("textbox");
    expect(box).toHaveTextContent("Hello");

    box.textContent = "Hello\n you";
    fireEvent.input(box);
    expect(onChange).toHaveBeenLastCalledWith("a.title", "Hello you");

    box.textContent = "";
    fireEvent.input(box);
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.blur(box);
    expect(onChange).toHaveBeenLastCalledWith("a.title", "");
  });

  it("doesn't redraw words while you are typing them", () => {
    const { rerender } = render(
      <InlineText path="a" value="One" onChange={jest.fn()} />,
    );
    const box = screen.getByRole("textbox");
    box.focus();
    rerender(<InlineText path="a" value="Two" onChange={jest.fn()} />);
    expect(box).toHaveTextContent("One");
    box.blur();
    rerender(<InlineText path="a" value="Three" onChange={jest.fn()} />);
    expect(box).toHaveTextContent("Three");
  });

  it("types a space inside a button instead of clicking it", () => {
    document.execCommand = jest.fn();
    const onKeyDown = jest.fn();
    render(
      <button onKeyDown={onKeyDown}>
        <InlineText path="a" value="Tab" onChange={jest.fn()} />
      </button>,
    );
    const box = screen.getByRole("textbox");
    expect(fireEvent.keyDown(box, { key: " " })).toBe(false);
    expect(document.execCommand).toHaveBeenCalledWith("insertText", false, " ");
    fireEvent.keyDown(box, { key: "ArrowRight" });
    expect(onKeyDown).not.toHaveBeenCalled();
  });
});

it("InlineHtml saves clean HTML", () => {
  const onChange = jest.fn();
  render(<InlineHtml path="a.body" value="<p>Hi</p>" onChange={onChange} />);
  const box = screen.getByRole("textbox");
  box.innerHTML = '<div style="color:red"><b>Hi</b></div>';
  fireEvent.input(box);
  expect(onChange).toHaveBeenCalledWith("a.body", "<p><strong>Hi</strong></p>");
});
