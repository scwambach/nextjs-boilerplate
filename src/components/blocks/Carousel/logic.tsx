/**
 * Schedules the next slide unless the visitor prefers reduced motion
 * @param onNext - Shows the next slide
 * @param interval - Milliseconds to wait
 * @returns Function that cancels the change, if one was scheduled
 */
export const startAutoplay = (
  onNext: () => void,
  interval: number,
): (() => void) | undefined => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const timer = window.setTimeout(onNext, interval);
  return () => window.clearTimeout(timer);
};
