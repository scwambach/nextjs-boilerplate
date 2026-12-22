import { cleanUrl } from "@/content/html";

/**
 * Formats the chosen words
 * @param command - What to do, e.g. "bold"
 * @param value - Extra detail, e.g. a tag name
 */
export const format = (command: string, value?: string) => {
  document.execCommand(command, false, value);
};

/** Asks for an address and links the chosen words to it */
export const addLink = () => {
  if (document.getSelection()?.isCollapsed !== false) {
    window.alert("Choose some words first.");
    return;
  }

  const answer = window.prompt("Where should it go? (Leave empty for no link)");
  if (answer === null) return;
  if (answer.trim() === "") return format("unlink");

  const url = cleanUrl(answer);
  if (url) format("createLink", url);
  else window.alert("That isn't a web address. Try /blog or example.com");
};
