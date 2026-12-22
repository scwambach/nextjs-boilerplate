import { fireEvent, render, screen } from "@testing-library/react";
import CssInput from "./index";

const onChange = jest.fn();
const open = (value: string) =>
  render(
    <>
      <div className="edit-canvas-page">
        <span className="editable-mark" data-edit-path="site.header">
          <header className="site-header">
            <b className="logo">Hi</b>
          </header>
        </span>
      </div>
      <CssInput
        label="SCSS"
        value={value}
        path="site.header.css"
        onChange={onChange}
      />
    </>,
  );

beforeEach(() => {
  onChange.mockClear();
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ problem: "A } is missing." }),
  });
});

it("explains a mistake", async () => {
  open("h2 {");
  // Loading the editor can take a while when the computer is busy
  const problem = await screen.findByText(/A } is missing/, {}, { timeout: 4000 });
  expect(problem).toBeInTheDocument();
  expect(await screen.findByLabelText("SCSS")).toBeInvalid();
});

it("adds a part that was picked", async () => {
  open("");
  const box = await screen.findByLabelText("SCSS");
  fireEvent.click(screen.getByRole("button", { name: /^Parts/ }));
  fireEvent.click(screen.getByRole("button", { name: ".logo" }));
  expect(onChange).toHaveBeenCalledWith("site.header.css", ".logo {\n  \n}\n");
  expect(box).toHaveFocus();
});
