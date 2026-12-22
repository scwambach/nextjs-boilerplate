import { fireEvent, render, screen } from "@testing-library/react";
import CssInput from "./index";

const onChange = jest.fn();
const open = (value: string) =>
  render(
    <>
      <div className="edit-canvas-page">
        <span data-edit-path="site.header">
          <b className="logo">Hi</b>
        </span>
      </div>
      <CssInput
        label="CSS"
        value={value}
        path="site.header.css"
        onChange={onChange}
      />
    </>,
  );

beforeEach(() => onChange.mockClear());

it("explains a mistake", () => {
  open("h2 {");
  expect(screen.getByLabelText("CSS")).toBeInvalid();
  expect(screen.getByText(/A } is missing/)).toBeInTheDocument();
});

it("adds a part that was picked", () => {
  open("");
  fireEvent.click(screen.getByRole("button", { name: /^Parts/ }));
  fireEvent.click(screen.getByRole("button", { name: ".logo" }));
  expect(onChange).toHaveBeenCalledWith("site.header.css", ".logo {\n  \n}\n");
  expect(screen.getByLabelText("CSS")).toHaveFocus();
});
