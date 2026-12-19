import { NextResponse } from "next/server";
import { requireCreatorOrAdmin } from "@/lib/auth";
import { createCatalogModel, listCatalogModels } from "@/lib/repository";
import { createCatalogModelSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const user = await requireCreatorOrAdmin(request);
  if (!user) {
    return NextResponse.json(
      { error: "Akses khusus kreator atau admin." },
      { status: 403 }
    );
  }

  const models = await listCatalogModels({
    includeInactive: true,
    creatorId: user.role === "admin" ? undefined : user.id,
  });
  return NextResponse.json({ models });
}

export async function POST(request: Request) {
  const user = await requireCreatorOrAdmin(request);
  if (!user) {
    return NextResponse.json(
      { error: "Akses khusus kreator atau admin." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createCatalogModelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data karya tidak valid." },
        { status: 400 }
      );
    }

    const model = await createCatalogModel({
      ...parsed.data,
      creatorId: user.id,
      creatorName: user.name,
      // Creators cannot self-promote to homepage featured unless admin
      isFeatured: user.role === "admin" ? parsed.data.isFeatured : false,
    });
    return NextResponse.json({ model }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "SLUG_EXISTS") {
      return NextResponse.json(
        { error: "Slug karya sudah digunakan." },
        { status: 409 }
      );
    }
    console.error("POST /api/creator/models error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan karya." },
      { status: 500 }
    );
  }
}
