"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useEffect, useSyncExternalStore } from "react";
import { getTheme, saveTheme, subscribeToTheme, type Theme } from "./logic";
import "./styles.scss";

export default function ThemeToggle() {
  // The server can't know the saved theme, so the first draw is always light
  const theme = useSyncExternalStore<Theme>(
    subscribeToTheme,
    getTheme,
    () => "light",
  );

  // Reads the saved theme, since the first draw can be wrong about it
  useEffect(() => {
    document.documentElement.dataset.theme = getTheme();
  }, [theme]);

  const nextTheme = theme === "light" ? "dark" : "light";
  const label = `Switch to ${nextTheme} mode`;

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => saveTheme(nextTheme)}
      aria-label={label}
      title={label}
    >
      {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
      <span>{theme === "light" ? "Dark" : "Light"}</span>
    </button>
  );
}
