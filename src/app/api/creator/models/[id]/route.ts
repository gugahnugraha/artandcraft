import { NextResponse } from "next/server";
import { requireCreatorOrAdmin } from "@/lib/auth";
import {
  deleteCatalogModel,
  getCatalogModelById,
  updateCatalogModel,
} from "@/lib/repository";
import { updateCatalogModelSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/creator/models/[id]">
) {
  const user = await requireCreatorOrAdmin(request);
  if (!user) {
    return NextResponse.json(
      { error: "Akses khusus kreator atau admin." },
      { status: 403 }
    );
  }

  const { id } = await ctx.params;
  const existing = await getCatalogModelById(id);
  if (!existing) {
    return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  }
  if (user.role !== "admin" && existing.creatorId !== user.id) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin mengubah karya ini." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateCatalogModelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
        { status: 400 }
      );
    }

    const updated = await updateCatalogModel(id, {
      ...parsed.data,
      isFeatured: user.role === "admin" ? parsed.data.isFeatured : undefined,
    });
    return NextResponse.json({ model: updated });
  } catch (err) {
    console.error("PATCH /api/creator/models/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui karya." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  ctx: RouteContext<"/api/creator/models/[id]">
) {
  const user = await requireCreatorOrAdmin(request);
  if (!user) {
    return NextResponse.json(
      { error: "Akses khusus kreator atau admin." },
      { status: 403 }
    );
  }

  const { id } = await ctx.params;
  const existing = await getCatalogModelById(id);
  if (!existing) {
    return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
  }
  if (user.role !== "admin" && existing.creatorId !== user.id) {
    return NextResponse.json(
      { error: "Anda tidak memiliki izin menghapus karya ini." },
      { status: 403 }
    );
  }

  await deleteCatalogModel(id);
  return NextResponse.json({ ok: true });
}
