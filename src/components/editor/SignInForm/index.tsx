"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/modules/Button";
import FormField from "@/components/modules/FormField";
import { requestLink } from "./logic";

/** Emails a sign-in link to the site's owner */
export default function SignInForm() {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setIsSending(true);
    setMessage(await requestLink(String(email)));
    setIsSending(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormField label="Email" name="email" type="email" required />
      <Button
        type="submit"
        label={isSending ? "Sending..." : "Email me a link"}
        disabled={isSending}
      />
      <p role="status">{message}</p>
    </form>
  );
}
