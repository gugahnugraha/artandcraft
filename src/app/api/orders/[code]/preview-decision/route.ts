import { NextResponse } from "next/server";
import { submitPreviewDecision } from "@/lib/repository";
import { previewDecisionSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/orders/[code]/preview-decision">
) {
  try {
    const { code } = await ctx.params;
    const body = await request.json();
    const parsed = previewDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Keputusan preview tidak valid." },
        { status: 400 }
      );
    }

    const updated = await submitPreviewDecision(code, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Pesanan atau item tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: { ...updated, adminNotes: null } });
  } catch (err) {
    console.error("POST /api/orders/[code]/preview-decision error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan keputusan preview 3D." },
      { status: 500 }
    );
  }
}
