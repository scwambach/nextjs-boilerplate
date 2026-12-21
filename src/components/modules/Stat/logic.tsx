export type StatFormat = "number" | "currency" | "percentage";

export interface FormatStatOptions {
  format?: StatFormat;
  decimals?: boolean;
  maxValue?: number;
}

/**
 * Formats a stat value for display
 * @param value - Number to format
 * @param options - Format, decimals and largest value to show
 * @returns Text such as "1,200", "$1,200", "85%" or "99+"
 */
export const formatStat = (
  value: number,
  { format = "number", decimals = false, maxValue }: FormatStatOptions = {},
): string => {
  const isOverMax = maxValue !== undefined && value > maxValue;
  const shown = isOverMax ? maxValue : value;
  const digits = decimals ? 2 : 0;

  const text =
    format === "currency"
      ? shown.toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        })
      : shown.toLocaleString("en-US");

  return `${text}${format === "percentage" ? "%" : ""}${isOverMax ? "+" : ""}`;
};
