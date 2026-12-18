import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateOrderStatus } from "@/lib/repository";
import { updateOrderStatusSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/orders/[id]/status">
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  try {
    const { id } = await ctx.params;
    const body = await request.json();
    const parsed = updateOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input status tidak valid." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(id, {
      ...parsed.data,
      actorName: admin.name,
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("PATCH /api/admin/orders/[id]/status error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}
