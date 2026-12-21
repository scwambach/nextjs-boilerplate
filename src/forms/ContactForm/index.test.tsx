import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "./index";

describe("ContactForm", () => {
  it("submits only once the required fields are filled", async () => {
    const onSubmit = jest.fn();
    render(<ContactForm heading="Contact" onSubmit={onSubmit} />);
    const submit = screen.getByRole("button", { name: "Submit" });

    await userEvent.click(submit);
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Ann");
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "ann@example.com");
    await userEvent.type(screen.getByRole("textbox", { name: "Message" }), "Hello");
    await userEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
