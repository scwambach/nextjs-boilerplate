/**
 * Asks for a sign-in link
 * @param email - Email that was typed
 * @returns Message to show
 */
export const requestLink = async (email: string): Promise<string> => {
  try {
    const response = await fetch("/api/edit/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (response.ok) {
      return "Check your email. If that address can edit this site, a link is on its way.";
    }
    const data = await response.json();
    return data.error ?? "Something went wrong. Try again.";
  } catch {
    return "Couldn't reach the site. Check your connection.";
  }
};
