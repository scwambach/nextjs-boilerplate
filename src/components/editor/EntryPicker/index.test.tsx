import { fireEvent, render, screen } from "@testing-library/react";
import type { PanelActions } from "@/components/editor/EditPanel";
import { DEFAULT_CONTENT } from "@/content/defaults";
import EntryPicker from "./index";

const actions = {
  content: DEFAULT_CONTENT,
  onChange: jest.fn(),
  onSelect: jest.fn(),
} as unknown as PanelActions;

const open = (value?: string[], content = DEFAULT_CONTENT) =>
  render(
    <EntryPicker
      field={{
        type: "entries",
        name: "authors",
        label: "Authors",
        from: "authors",
        emptyLabel: "Choose authors",
      }}
      value={value}
      path="posts.0.authors"
      actions={{ ...actions, content }}
    />,
  );
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => jest.clearAllMocks());

describe("EntryPicker", () => {
  it("picks several from the dropdown", () => {
    open(["jane-smith"]);
    expect(screen.queryByRole("checkbox")).toBeNull();
    click("1 selected");
    expect(screen.getByLabelText("Jane Smith")).toBeChecked();
    fireEvent.click(screen.getByLabelText("Bob Johnson"));
    expect(actions.onChange).toHaveBeenCalledWith("posts.0.authors", [
      "jane-smith",
      "bob-johnson",
    ]);
    // Stays open to pick more
    expect(screen.getByLabelText("Bob Johnson")).toBeInTheDocument();
  });

  it("opens a picked name, or unselects it", () => {
    open(["gone", "bob-johnson"]);
    click("Edit Bob Johnson");
    expect(actions.onSelect).toHaveBeenCalledWith("authors.1");
    click("Unselect Bob Johnson");
    expect(actions.onChange).toHaveBeenCalledWith("posts.0.authors", undefined);
  });

  it("closes with Escape or a click somewhere else", () => {
    open();
    click("Choose authors");
    fireEvent.keyDown(screen.getByLabelText("Jane Smith"), { key: "Escape" });
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.getByRole("button")).toHaveFocus();

    click("Choose authors");
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("says when there is nobody to pick", () => {
    open(undefined, { ...DEFAULT_CONTENT, authors: [] });
    click("Choose authors");
    expect(screen.getByText(/Authors is empty/)).toBeInTheDocument();
  });
});
