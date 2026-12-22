import { after } from "next/server";
import { isOwner } from "@/server/auth";
import { sendSignInEmail } from "@/server/email";
import { allowRequest } from "@/server/rateLimit";
import { createToken } from "@/server/token";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Emails a sign-in link, but only to the owner. The answer is the same for
 * every email, so nobody can use this to find out which one works.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "")
    .trim()
    .toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Enter a valid email." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (!allowRequest(`email:${email}`, 5) || !allowRequest(`ip:${ip}`, 20)) {
    return Response.json(
      { error: "Too many tries. Wait 15 minutes." },
      { status: 429 },
    );
  }

  // The live site never trusts the request's own address, which can be faked
  const site = isDevelopment ? request.url : process.env.SITE_URL;
  if (!site || !process.env.EDIT_AUTH_SECRET) {
    console.error("Sign-in needs SITE_URL and EDIT_AUTH_SECRET.");
    return Response.json(
      { error: "Sign-in isn't set up yet." },
      { status: 500 },
    );
  }

  after(async () => {
    if (!isOwner(email)) return;
    try {
      const link = new URL("/api/edit/verify", site);
      link.searchParams.set("token", createToken("link", email));
      if (isDevelopment)
        console.log(`Sign-in link (this computer only): ${link}`);
      await sendSignInEmail(email, link.toString());
    } catch (error) {
      console.error("Couldn't send the sign-in email", error);
    }
  });

  return Response.json({ sent: true });
}
