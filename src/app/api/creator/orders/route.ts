import { NextResponse } from "next/server";
import { requireCreatorOrAdmin } from "@/lib/auth";
import { listCreatorOrders } from "@/lib/repository";

export async function GET(request: Request) {
  const user = await requireCreatorOrAdmin(request);
  if (!user) {
    return NextResponse.json(
      { error: "Akses khusus kreator atau admin." },
      { status: 403 }
    );
  }

  const orders = await listCreatorOrders(user.id);
  return NextResponse.json({ orders });
}
