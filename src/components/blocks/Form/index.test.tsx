import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Form from "./index";

describe("Form", () => {
  it("renders its fields and submits", async () => {
    const onSubmit = jest.fn();
    render(
      <Form heading="Sign up" submitLabel="Join" onSubmit={onSubmit}>
        <input aria-label="Name" />
      </Form>,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Join" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
