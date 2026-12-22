/**
 * Works out which image the arrow keys move to
 * @param key - Pressed key
 * @param index - Current image
 * @param count - Number of images
 * @returns Image to show, stopping at the first and last
 */
export const getNextImage = (
  key: string,
  index: number,
  count: number,
): number => {
  if (key === "ArrowLeft") return Math.max(index - 1, 0);
  if (key === "ArrowRight") return Math.min(index + 1, count - 1);
  return index;
};
