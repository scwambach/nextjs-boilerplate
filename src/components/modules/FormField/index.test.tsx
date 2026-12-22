import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormField from "./index";

const choices = [
  { label: "One", value: "1" },
  { label: "Two", value: "2" },
  { label: "Three", value: "3", disabled: true },
];

describe("FormField", () => {
  it("links the label and description to a text input", () => {
    render(
      <FormField
        label="Name"
        name="name"
        description="Your full name"
        required
      />,
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toHaveAttribute("name", "name");
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription("Your full name");
  });

  it("renders a textarea", () => {
    render(<FormField label="Notes" name="notes" type="textarea" />);
    expect(screen.getByLabelText("Notes").tagName).toBe("TEXTAREA");
  });

  it("renders a select with an empty first option", async () => {
    render(
      <FormField label="Pick" name="pick" type="select" choices={choices} />,
    );
    const select = screen.getByRole("combobox", { name: "Pick" });
    expect(select).toHaveValue("");
    await userEvent.selectOptions(select, "Two");
    expect(select).toHaveValue("2");
  });

  it("renders a multiselect", async () => {
    render(
      <FormField
        label="Pick"
        name="pick"
        type="multiselect"
        choices={choices}
        defaultValue="1"
      />,
    );
    const select = screen.getByRole("listbox", { name: "Pick" });
    await userEvent.selectOptions(select, "Two");
    expect(select).toHaveValue(["1", "2"]);
  });

  it("starts a multiselect empty by default", () => {
    render(
      <FormField label="Pick" name="pick" type="multiselect" choices={choices} />,
    );
    expect(screen.getByRole("listbox")).toHaveValue([]);
  });

  it("groups checkboxes", async () => {
    render(
      <FormField
        label="Toppings"
        name="toppings"
        type="checkbox"
        choices={choices}
        defaultValue="1"
      />,
    );
    expect(screen.getByRole("group", { name: "Toppings" })).toBeInTheDocument();
    expect(screen.getByLabelText("One")).toBeChecked();
    await userEvent.click(screen.getByLabelText("Two"));
    expect(screen.getByLabelText("Two")).toBeChecked();
    expect(screen.getByLabelText("Three")).toBeDisabled();
  });

  it("allows one radio choice at a time", async () => {
    render(
      <FormField
        label="Size"
        name="size"
        type="radio"
        choices={choices}
        required
      />,
    );
    await userEvent.click(screen.getByLabelText("One"));
    await userEvent.click(screen.getByLabelText("Two"));
    expect(screen.getByLabelText("One")).not.toBeChecked();
    expect(screen.getByLabelText("Two")).toBeRequired();
  });
});
