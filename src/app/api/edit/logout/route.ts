import { cookies } from "next/headers";
import { HINT_COOKIE, SESSION_COOKIE } from "@/server/auth";

/** Signs out */
export async function POST() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(HINT_COOKIE);

  // 303 turns the form's POST into a normal page visit
  return new Response(null, {
    status: 303,
    headers: { Location: "/edit/login?signedOut=1" },
  });
}
