import { fireEvent, render, screen } from "@testing-library/react";
import SignInForm from "./index";

const submit = () => {
  render(<SignInForm />);
  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: "a@b.co" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Email me a link" }));
};

describe("SignInForm", () => {
  it("says to check your email", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    submit();
    expect(await screen.findByText(/Check your email/)).toBeInTheDocument();
  });

  it("shows problems", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Too many tries. Wait 15 minutes." }),
    });
    submit();
    expect(await screen.findByText(/Too many tries/)).toBeInTheDocument();
  });
});
