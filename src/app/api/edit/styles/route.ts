import { MAX_CSS } from "@/content/clean";
import { canEdit } from "@/server/auth";
import { compileScss } from "@/server/styles";

/** Turns SCSS into CSS while it is being typed */
export async function PUT(request: Request) {
  if (!(await canEdit())) {
    return Response.json({ error: "Sign in again." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.source !== "string" || body.source.length > MAX_CSS) {
    return Response.json({ error: "That is too long." }, { status: 400 });
  }
  return Response.json(compileScss(body.source));
}
