import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { HINT_COOKIE, isOwner, SESSION_COOKIE } from "@/server/auth";
import { createToken, readToken, SESSION_DAYS } from "@/server/token";

const readEmail = (token: string | null): string | null => {
  try {
    return readToken(token, "link");
  } catch {
    return null;
  }
};

/** The link in the sign-in email lands here */
export async function GET(request: NextRequest) {
  const email = readEmail(request.nextUrl.searchParams.get("token"));
  if (!email || !isOwner(email)) redirect("/edit/login?expired=1");

  const options = {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  } as const;
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createToken("session", email), {
    ...options,
    httpOnly: true,
  });
  jar.set(HINT_COOKIE, "1", options);

  redirect("/edit");
}
