import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { uploadItemPreviewRenders } from "@/lib/repository";
import { uploadPreviewSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/orders/[id]/preview">
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  try {
    const { id } = await ctx.params;
    const body = await request.json();
    const parsed = uploadPreviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data preview tidak valid." },
        { status: 400 }
      );
    }

    const updated = await uploadItemPreviewRenders(id, {
      ...parsed.data,
      actorName: admin.name,
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Pesanan atau item tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("POST /api/admin/orders/[id]/preview error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan preview 3D." },
      { status: 500 }
    );
  }
}
