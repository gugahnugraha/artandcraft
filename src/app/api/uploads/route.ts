import { NextResponse } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";
import { recordUploadedAsset } from "@/lib/repository";
import {
  ALLOWED_IMAGE_TYPES,
  generateObjectKey,
  MAX_UPLOAD_BYTES,
  putObjectBuffer,
} from "@/lib/storage";
import { assetKindSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kindRaw = String(formData.get("kind") ?? "custom_photo");

    const kindParsed = assetKindSchema.safeParse(kindRaw);
    if (!kindParsed.success) {
      return NextResponse.json(
        { error: "Jenis upload tidak valid." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar wajib dilampirkan." },
        { status: 400 }
      );
    }

    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      return NextResponse.json(
        { error: "Format file harus JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 10 MB." },
        { status: 400 }
      );
    }

    // Only admin/creator can upload catalog model thumbnails; only admin can upload 3D preview renders
    const sessionUser = await getSessionUserFromRequest(request);
    if (
      kindParsed.data === "model_thumbnail" &&
      sessionUser?.role !== "admin" &&
      sessionUser?.role !== "creator"
    ) {
      return NextResponse.json(
        { error: "Hanya kreator atau admin yang dapat mengunggah gambar produk." },
        { status: 403 }
      );
    }
    if (kindParsed.data === "preview_render" && sessionUser?.role !== "admin") {
      return NextResponse.json(
        { error: "Hanya admin yang dapat mengunggah preview 3D." },
        { status: 403 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const key = generateObjectKey(kindParsed.data, file.type);
    const stored = await putObjectBuffer({
      key,
      buffer,
      contentType: file.type,
    });

    await recordUploadedAsset({
      objectKey: stored.key,
      originalName: file.name,
      contentType: file.type,
      sizeBytes: file.size,
      storageDriver: stored.driver,
      kind: kindParsed.data,
      ownerUserId: sessionUser?.id ?? null,
    });

    return NextResponse.json(
      {
        objectKey: stored.key,
        url: stored.url,
        storageDriver: stored.driver,
        contentType: file.type,
        sizeBytes: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/uploads error:", err);
    return NextResponse.json(
      { error: "Gagal mengunggah file gambar." },
      { status: 500 }
    );
  }
}
