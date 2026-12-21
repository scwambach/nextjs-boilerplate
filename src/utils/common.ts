import type { HeadingLevel } from "./types";

/**
 * Joins class names, skipping empty values
 * @param classes - Class names or falsy values
 * @returns Space-separated class string
 */
export const classNames = (
  ...classes: (string | false | null | undefined)[]
): string => classes.filter(Boolean).join(" ");

/**
 * Gets the heading level nested one step below another, capped at 6
 * @param level - Parent heading level
 * @returns Child heading level
 */
export const getChildHeadingLevel = (level: HeadingLevel): HeadingLevel =>
  Math.min(level + 1, 6) as HeadingLevel;

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export interface DateParts {
  month: string;
  day: string;
  year: string;
}

/**
 * Splits an ISO date into display parts. Reads the calendar date as written, so
 * the result never shifts with the server's or visitor's time zone.
 * @param date - ISO date, e.g. "2026-08-19"
 * @returns Date parts, or null if the date is not valid
 */
export const getDateParts = (date: string): DateParts | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  const month = match && MONTHS[Number(match[2]) - 1];

  if (!match || !month) return null;

  return { month, day: match[3], year: match[1] };
};

/**
 * Formats an ISO date for display
 * @param date - ISO date, e.g. "2026-08-19"
 * @returns Date such as "Aug 19, 2026", or the original text if not valid
 */
export const formatDate = (date: string): string => {
  const parts = getDateParts(date);
  return parts ? `${parts.month} ${parts.day}, ${parts.year}` : date;
};

/**
 * Formats a 24-hour time for display
 * @param time - Time such as "19:30"
 * @returns Time such as "7:30 PM", or the original text if not valid
 */
export const formatTime = (time: string): string => {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)/.exec(time);
  if (!match) return time;

  const hours = Number(match[1]);
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? "AM" : "PM"}`;
};

/**
 * Joins names into a readable list
 * @param names - Names to join
 * @returns List such as "Ann, Bob and Cy"
 */
export const joinNames = (names: string[]): string =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
