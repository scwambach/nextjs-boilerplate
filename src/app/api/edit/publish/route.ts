import { canEdit } from "@/server/auth";
import { ContentChangedError, publishDraft } from "@/server/content";

/** Shows the draft to visitors. PUT, so other websites can't trigger it. */
export async function PUT(request: Request) {
  if (!(await canEdit())) {
    return Response.json({ error: "Sign in again." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);

  try {
    await publishDraft(body?.basedOn ?? null);
    return Response.json({ published: true });
  } catch (error) {
    if (error instanceof ContentChangedError) {
      return Response.json({ error: "Changed elsewhere." }, { status: 409 });
    }
    console.error("Couldn't publish", error);
    return Response.json({ error: "Couldn't publish." }, { status: 500 });
  }
}
