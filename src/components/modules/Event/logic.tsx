import { formatTime } from "@/utils/common";

/**
 * Describes when an event runs
 * @param startTime - 24-hour start time
 * @param endTime - Optional 24-hour end time
 * @returns Text such as "7:00 PM - 9:00 PM" or "Starts at 7:00 PM"
 */
export const getTimeText = (startTime: string, endTime?: string): string =>
  endTime
    ? `${formatTime(startTime)} - ${formatTime(endTime)}`
    : `Starts at ${formatTime(startTime)}`;

/**
 * Builds a Google Maps link for an address
 * @param address - Street address
 * @returns Map search link
 */
export const getMapLink = (address: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
