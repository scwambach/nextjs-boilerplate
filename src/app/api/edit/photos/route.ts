import { canEdit } from "@/server/auth";
import { isPhotoType, MAX_PHOTO_BYTES, savePhoto } from "@/server/photos";

/** Uploads one picture, sent as the request body */
export async function PUT(request: Request) {
  if (!(await canEdit())) {
    return Response.json({ error: "Sign in again." }, { status: 401 });
  }

  const type = request.headers.get("content-type") ?? "";
  if (!isPhotoType(type)) {
    return Response.json(
      { error: "Upload a PNG, JPG, WebP or GIF." },
      { status: 400 },
    );
  }

  const isCrop = new URL(request.url).searchParams.has("crop");
  const data = await request.arrayBuffer();
  if (data.byteLength === 0 || data.byteLength > MAX_PHOTO_BYTES) {
    return Response.json(
      { error: "That picture is too big. Keep it under 5 MB." },
      { status: 400 },
    );
  }

  try {
    return Response.json({ url: await savePhoto(data, type, isCrop) });
  } catch (error) {
    console.error("Couldn't save a picture", error);
    return Response.json({ error: "Couldn't upload it." }, { status: 500 });
  }
}
