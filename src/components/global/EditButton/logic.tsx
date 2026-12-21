/**
 * Checks if this browser signed in to edit. The cookie only shows the button.
 * The server checks the real sign-in.
 * @param cookies - The page's cookies
 * @returns True if the Edit button should show
 */
export const hasEditHint = (cookies: string): boolean =>
  cookies.split("; ").includes("can-edit=1");

/** Cookies don't announce changes, so there is nothing to listen for */
export const subscribeToNothing = () => () => {};
