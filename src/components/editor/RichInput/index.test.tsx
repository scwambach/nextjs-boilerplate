import { fireEvent, render, screen } from "@testing-library/react";
import RichInput from ".";

const onChange = jest.fn();
const open = (value: string) =>
  render(
    <RichInput
      label="Text"
      path="a.text"
      value={value}
      uploads={["/api/photos/mine.webp"]}
      onUpload={jest.fn()}
      onChange={onChange}
    />,
  );
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  onChange.mockReset();
  document.execCommand = jest.fn();
});

it.each([
  ["Heading (H2)", "h2"],
  ["Smaller heading (H3)", "h3"],
])("makes a %s", (name, tag) => {
  open("<p>Hi</p>");
  click(name);
  expect(document.execCommand).toHaveBeenCalledWith("formatBlock", false, tag);
});

it("adds a picture, then closes the choices", () => {
  open("<p>Hi</p>");
  screen.getByRole("textbox").focus();
  click("Picture");
  // Or the words would save over the picture
  expect(document.body).toHaveFocus();
  click("Use mine.webp");
  expect(onChange).toHaveBeenCalledWith(
    "a.text",
    '<p>Hi</p><p><img src="/api/photos/mine.webp" alt="" loading="lazy"></p>',
  );
  expect(screen.queryByText("Upload from this device")).toBeNull();
});

it("describes and removes pictures", () => {
  open('<p>Hi</p><p><img src="/images/photo.jpg" alt=""></p>');
  fireEvent.change(screen.getByLabelText("Describe the picture"), {
    target: { value: "A dog" },
  });
  expect(onChange).toHaveBeenLastCalledWith(
    "a.text",
    expect.stringContaining('alt="A dog"'),
  );
  click("Remove");
  expect(onChange).toHaveBeenLastCalledWith("a.text", "<p>Hi</p>");
});
