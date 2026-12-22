import { getSiteVariables, stepNumber } from "./logic";

it("reads variables, and skips sheets it can't open", () => {
  const style = Object.assign(["--color-primary", "color"], {
    getPropertyValue: () => " #fff",
  });
  const sheets = [
    { cssRules: [{ selectorText: ":root", style }, { selectorText: "a" }] },
    {
      get cssRules() {
        throw new Error("Blocked");
      },
    },
  ] as unknown as CSSStyleSheet[];
  expect(getSiteVariables(sheets)).toEqual({ "--color-primary": "#fff" });
});

describe("stepNumber", () => {
  /** The | is the cursor */
  const step = (text: string, amount: number) => {
    const line = text.replace("|", "");
    const change = stepNumber(line, text.indexOf("|"), amount);
    return (
      change &&
      line.slice(0, change.from) + change.insert + line.slice(change.to)
    );
  };

  it.each([
    ["top: 1|0px;", 1, "top: 11px;"],
    ["top: 10px|;", -10, "top: 0px;"],
    ["top: |0;", -1, "top: -1;"],
    ["top: -1|px;", 1, "top: 0px;"],
    ["top: 0.2|rem;", 0.1, "top: 0.3rem;"],
    ["top: .5|rem;", 1, "top: 1.5rem;"],
    ["margin: 1px 2|px 3px;", 1, "margin: 1px 3px 3px;"],
    ["width: calc(100|% - 4px);", -1, "width: calc(99% - 4px);"],
  ])("changes %s by %d", (text, amount, result) => {
    expect(step(text, amount)).toBe(result);
  });

  it.each([
    "h2| {",
    "color: #123|;",
    "$size2|: 4px;",
    ".col-2| {",
    "to|p: 4px;",
  ])("leaves %s alone", (text) => expect(step(text, 1)).toBeNull());
});
