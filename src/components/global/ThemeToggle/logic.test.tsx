import { getTheme, saveTheme, subscribeToTheme, THEME_SCRIPT } from "./logic";

it("saves the theme and tells listeners until they stop", () => {
  window.localStorage.clear();
  const onChange = jest.fn();
  const stop = subscribeToTheme(onChange);
  expect(getTheme()).toBe("light");

  saveTheme("dark");
  expect(getTheme()).toBe("dark");
  expect(onChange).toHaveBeenCalledTimes(1);

  stop();
  saveTheme("light");
  expect(onChange).toHaveBeenCalledTimes(1);
});

it.each(["dark", "light"] as const)(
  "sets the saved %s theme before the page is drawn",
  (theme) => {
    saveTheme(theme);
    new Function(THEME_SCRIPT)();
    expect(document.documentElement.dataset.theme).toBe(theme);
  },
);
