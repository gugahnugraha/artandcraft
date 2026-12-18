import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  deleteCatalogModel,
  getCatalogModelById,
  getCatalogModelBySlug,
  updateCatalogModel,
} from "@/lib/repository";
import { updateCatalogModelSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/models/[id]">
) {
  const { id } = await ctx.params;
  const model =
    (await getCatalogModelBySlug(id)) ?? (await getCatalogModelById(id));
  if (!model) {
    return NextResponse.json({ error: "Model tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ model });
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/models/[id]">
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  try {
    const { id } = await ctx.params;
    const body = await request.json();
    const parsed = updateCatalogModelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
        { status: 400 }
      );
    }

    const updated = await updateCatalogModel(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Model tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ model: updated });
  } catch (err) {
    console.error("PATCH /api/models/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui model." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  ctx: RouteContext<"/api/models/[id]">
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  const { id } = await ctx.params;
  const deleted = await deleteCatalogModel(id);
  if (!deleted) {
    return NextResponse.json({ error: "Model tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
