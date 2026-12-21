import "server-only";
import nodemailer from "nodemailer";
import { LINK_MINUTES } from "./token";

/**
 * Emails a sign-in link
 * @param to - Who gets it
 * @param link - Sign-in link
 */
export const sendSignInEmail = async (
  to: string,
  link: string,
): Promise<void> => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD are not set.");
  }

  const note = `The link works for ${LINK_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`;
  await nodemailer
    .createTransport({ service: "gmail", auth: { user, pass } })
    .sendMail({
      from: user,
      to,
      subject: "Your link to edit the site",
      text: `Open this link to edit the site:\n\n${link}\n\n${note}`,
      html: `<p><a href="${link.replace(/"/g, "&quot;")}">Edit the site</a></p><p>${note}</p>`,
    });
};
