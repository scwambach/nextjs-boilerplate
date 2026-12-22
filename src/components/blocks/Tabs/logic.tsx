/**
 * Works out which tab a key moves to
 * @param key - Pressed key
 * @param index - Current tab
 * @param count - Number of tabs
 * @returns Tab to open, or null for other keys
 */
export const getNextTab = (
  key: string,
  index: number,
  count: number,
): number | null => {
  switch (key) {
    case "ArrowRight":
      return (index + 1) % count;
    case "ArrowLeft":
      return (index - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
};
