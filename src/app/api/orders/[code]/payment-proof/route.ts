import { NextResponse } from "next/server";
import { submitOrderPaymentProof } from "@/lib/repository";
import { paymentProofSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/orders/[code]/payment-proof">
) {
  try {
    const { code } = await ctx.params;
    const body = await request.json();
    const parsed = paymentProofSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Bukti pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const updated = await submitOrderPaymentProof(code, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Kode pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: { ...updated, adminNotes: null } });
  } catch (err) {
    console.error("POST /api/orders/[code]/payment-proof error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan bukti pembayaran." },
      { status: 500 }
    );
  }
}
