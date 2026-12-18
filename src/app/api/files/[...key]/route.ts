import { NextResponse } from "next/server";
import { getObjectStream } from "@/lib/storage";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/files/[...key]">
) {
  const { key } = await ctx.params;
  if (!key || key.length === 0) {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
  }

  try {
    const joinedKey = key.join("/");
    const file = await getObjectStream(joinedKey);
    if (!file) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(file.body), {
      status: 200,
      headers: {
        "Content-Type": file.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Key file tidak valid." }, { status: 400 });
  }
}
