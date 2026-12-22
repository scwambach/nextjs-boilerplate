/** Stands in for the block while its SCSS is turned into CSS */
export const BLOCK_TAG = "custom-css-block";

/**
 * Points CSS at one block
 * @param id - Id of the block, with only letters, numbers, - and _
 * @param css - CSS made from the block's SCSS, with BLOCK_TAG for the block
 * @returns CSS for the page
 */
export const scopeCss = (id: string, css: string): string => {
  // The #_ matches nothing. It makes these rules win over the site's own.
  const wrapper = `:is([data-custom-css="${id}"], #_)`;
  // Edit mode puts an extra element around some parts
  const block = `:is(${wrapper} > :not(.editable-mark), ${wrapper} > .editable-mark > *)`;
  return css.replaceAll(BLOCK_TAG, block);
};
