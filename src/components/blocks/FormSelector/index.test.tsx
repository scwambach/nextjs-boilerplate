import { render, screen } from "@testing-library/react";
import FormSelector from "./index";

describe("FormSelector", () => {
  it("renders the named form", () => {
    render(<FormSelector formName="ContactForm" heading="Write to us" />);
    expect(
      screen.getByRole("heading", { name: "Write to us" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Email" })).toBeInTheDocument();
  });

  it("renders nothing for an unknown form", () => {
    const { container } = render(
      <FormSelector formName={"Missing" as "ContactForm"} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
