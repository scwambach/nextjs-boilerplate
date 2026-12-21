import { formatStat } from "./logic";

describe("formatStat", () => {
  it("formats plain numbers with commas", () => {
    expect(formatStat(1234567)).toBe("1,234,567");
  });

  it("formats currency with and without cents", () => {
    expect(formatStat(1200, { format: "currency" })).toBe("$1,200");
    expect(formatStat(1200.5, { format: "currency", decimals: true })).toBe(
      "$1,200.50",
    );
  });

  it("formats percentages", () => {
    expect(formatStat(85, { format: "percentage" })).toBe("85%");
  });

  it("caps values over the maximum", () => {
    expect(formatStat(150, { maxValue: 99 })).toBe("99+");
    expect(formatStat(99, { maxValue: 99 })).toBe("99");
    expect(formatStat(5, { maxValue: 0 })).toBe("0+");
  });
});
