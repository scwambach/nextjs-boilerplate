import { getPhoto } from "@/server/photos";

/** Shows an uploaded picture to visitors */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/photos/[name]">,
) {
  const photo = await getPhoto((await params).name);
  if (!photo) return new Response(null, { status: 404 });

  return new Response(photo.data, {
    headers: {
      "Content-Type": photo.type,
      // Every upload gets its own name, so a picture never changes
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
