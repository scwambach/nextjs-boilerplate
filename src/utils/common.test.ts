import {
  classNames,
  formatDate,
  formatTime,
  getChildHeadingLevel,
  getDateParts,
  joinNames,
} from "./common";

describe("common utilities", () => {
  it("joins class names and skips empty values", () => {
    expect(classNames("a", false, undefined, null, "", "b")).toBe("a b");
  });

  it("gets child heading levels", () => {
    expect(getChildHeadingLevel(2)).toBe(3);
    expect(getChildHeadingLevel(6)).toBe(6);
  });

  it("formats dates exactly as written", () => {
    expect(getDateParts("2026-01-05")).toEqual({
      month: "Jan",
      day: "05",
      year: "2026",
    });
    expect(formatDate("2026-08-19")).toBe("Aug 19, 2026");
    expect(formatDate("2026-08-19T23:59:00-08:00")).toBe("Aug 19, 2026");
  });

  it("returns invalid dates unchanged", () => {
    expect(getDateParts("soon")).toBeNull();
    expect(getDateParts("2026-13-01")).toBeNull();
    expect(formatDate("soon")).toBe("soon");
  });

  it.each([
    ["00:05", "12:05 AM"],
    ["9:00", "9:00 AM"],
    ["12:00", "12:00 PM"],
    ["19:30", "7:30 PM"],
    ["25:00", "25:00"],
    ["noon", "noon"],
  ])("formats the time %s as %s", (input, expected) => {
    expect(formatTime(input)).toBe(expected);
  });

  it("joins names", () => {
    expect(joinNames([])).toBe("");
    expect(joinNames(["Ann"])).toBe("Ann");
    expect(joinNames(["Ann", "Bob"])).toBe("Ann and Bob");
    expect(joinNames(["Ann", "Bob", "Cy"])).toBe("Ann, Bob and Cy");
  });
});
