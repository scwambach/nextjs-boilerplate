import { cleanContent } from "@/content/clean";
import { canEdit } from "@/server/auth";
import { ContentChangedError, saveDraft } from "@/server/content";

/** Saves the draft */
export async function PUT(request: Request) {
  if (!(await canEdit())) {
    return Response.json({ error: "Sign in again." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const content = cleanContent(body?.content);
  if (!content) {
    return Response.json({ error: "That can't be saved." }, { status: 400 });
  }

  try {
    const savedAt = await saveDraft(content, body.basedOn ?? null);
    return Response.json({ savedAt });
  } catch (error) {
    if (error instanceof ContentChangedError) {
      return Response.json({ error: "Changed elsewhere." }, { status: 409 });
    }
    console.error("Couldn't save the draft", error);
    return Response.json({ error: "Couldn't save." }, { status: 500 });
  }
}
