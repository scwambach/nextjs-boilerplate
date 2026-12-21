export type Theme = "light" | "dark";

const KEY = "theme";
const CHANGE = "themechange";

/**
 * Reads the saved theme
 * @returns Theme, light if none is saved
 */
export const getTheme = (): Theme =>
  window.localStorage.getItem(KEY) === "dark" ? "dark" : "light";

/** Runs before the page is drawn, so a dark page never flashes white */
export const THEME_SCRIPT = `try{document.documentElement.dataset.theme=localStorage.getItem("${KEY}")==="dark"?"dark":"light"}catch{}`;

/**
 * Saves a theme and tells the page about it
 * @param theme - New theme
 */
export const saveTheme = (theme: Theme) => {
  window.localStorage.setItem(KEY, theme);
  window.dispatchEvent(new Event(CHANGE));
};

/**
 * Listens for theme changes, here or in another tab
 * @param onChange - Called after a change
 * @returns Function that stops listening
 */
export const subscribeToTheme = (onChange: () => void) => {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
};
