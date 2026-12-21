import type { FormEvent } from "react";
import { handleSubmit } from "./logic";

describe("handleSubmit", () => {
  it("prevents the reload and calls the handler", () => {
    const event = {
      preventDefault: jest.fn(),
    } as unknown as FormEvent<HTMLFormElement>;
    const onSubmit = jest.fn();
    handleSubmit(onSubmit)(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledWith(event);
    expect(() => handleSubmit()(event)).not.toThrow();
  });
});
