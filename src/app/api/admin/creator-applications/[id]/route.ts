import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { reviewCreatorApplication } from "@/lib/repository";
import { adminReviewApplicationSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/creator-applications/[id]">
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  try {
    const { id } = await ctx.params;
    const body = await request.json();
    const parsed = adminReviewApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
        { status: 400 }
      );
    }

    const result = await reviewCreatorApplication(id, parsed.data);
    if (!result) {
      return NextResponse.json({ error: "Pengajuan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("PATCH /api/admin/creator-applications/[id] error:", err);
    return NextResponse.json({ error: "Gagal memproses pengajuan." }, { status: 500 });
  }
}
