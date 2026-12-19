import { NextResponse } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  createPresignedUploadUrl,
  generateObjectKey,
} from "@/lib/storage";
import { presignUploadSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = presignUploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Permintaan upload tidak valid." },
        { status: 400 }
      );
    }

    if (parsed.data.kind === "model_thumbnail") {
      const user = await getSessionUserFromRequest(request);
      if (user?.role !== "admin" && user?.role !== "creator") {
        return NextResponse.json(
          { error: "Akses khusus kreator atau admin." },
          { status: 403 }
        );
      }
    }
    if (parsed.data.kind === "preview_render") {
      const user = await getSessionUserFromRequest(request);
      if (user?.role !== "admin") {
        return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
      }
    }

    const objectKey = generateObjectKey(parsed.data.kind, parsed.data.contentType);
    const presigned = await createPresignedUploadUrl({
      key: objectKey,
      contentType: parsed.data.contentType,
    });

    return NextResponse.json({
      objectKey,
      ...presigned,
    });
  } catch (err) {
    console.error("POST /api/uploads/presign error:", err);
    return NextResponse.json(
      { error: "Gagal membuat URL upload." },
      { status: 500 }
    );
  }
}
