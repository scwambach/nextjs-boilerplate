import { addLink } from "./logic";

describe("addLink", () => {
  const select = (isCollapsed: boolean) =>
    jest
      .spyOn(document, "getSelection")
      .mockReturnValue({ isCollapsed } as Selection);

  beforeEach(() => {
    document.execCommand = jest.fn();
    window.alert = jest.fn();
  });
  afterEach(() => jest.restoreAllMocks());

  it("asks for words first", () => {
    select(true);
    addLink();
    expect(window.alert).toHaveBeenCalledWith("Choose some words first.");
  });

  it.each([
    ["example.com", ["createLink", false, "https://example.com"]],
    ["", ["unlink", false, undefined]],
  ])("handles %p", (answer, command) => {
    select(false);
    window.prompt = jest.fn().mockReturnValue(answer);
    addLink();
    expect(document.execCommand).toHaveBeenCalledWith(...command);
  });

  it("turns away unsafe links", () => {
    select(false);
    window.prompt = jest.fn().mockReturnValue("javascript:alert(1)");
    addLink();
    expect(document.execCommand).not.toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalled();
  });
});
