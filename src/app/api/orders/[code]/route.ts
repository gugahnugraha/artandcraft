import { NextResponse } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";
import { getPaymentInstructions } from "@/lib/payment";
import { getOrderByCode } from "@/lib/repository";

export async function GET(
  request: Request,
  ctx: RouteContext<"/api/orders/[code]">
) {
  const { code } = await ctx.params;
  const order = await getOrderByCode(code);
  if (!order) {
    return NextResponse.json(
      { error: "Kode pesanan tidak ditemukan." },
      { status: 404 }
    );
  }

  const user = await getSessionUserFromRequest(request);
  const isAdmin = user?.role === "admin";

  return NextResponse.json({
    order: isAdmin ? order : { ...order, adminNotes: null },
    paymentInstructions: getPaymentInstructions(),
  });
}
