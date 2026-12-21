import type { FormEvent } from "react";

/**
 * Stops the page from reloading, then passes the event on
 * @param onSubmit - Optional submit handler
 * @returns Event handler function
 */
export const handleSubmit =
  (onSubmit?: (e: FormEvent<HTMLFormElement>) => void) =>
  (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit?.(e);
  };
