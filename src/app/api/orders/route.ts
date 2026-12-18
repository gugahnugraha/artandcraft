import { NextResponse } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";
import { getPaymentInstructions } from "@/lib/payment";
import { createOrder, listOrders } from "@/lib/repository";
import type { OrderStatus } from "@/lib/types";
import { createOrderSchema, orderStatusSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const user = await getSessionUserFromRequest(request);
    const url = new URL(request.url);
    const emailParam = url.searchParams.get("email")?.trim();
    const statusParam = url.searchParams.get("status")?.trim();
    const searchParam = url.searchParams.get("search")?.trim();

    if (user?.role === "admin") {
      const parsedStatus = statusParam
        ? orderStatusSchema.safeParse(statusParam)
        : null;
      const orders = await listOrders({
        status: parsedStatus?.success ? (parsedStatus.data as OrderStatus) : undefined,
        search: searchParam || undefined,
      });
      return NextResponse.json({ orders });
    }

    if (user) {
      const orders = await listOrders({ userId: user.id });
      return NextResponse.json({ orders });
    }

    if (emailParam) {
      const orders = await listOrders({ email: emailParam });
      // Strip private admin notes for unauthenticated lookup
      const sanitized = orders.map((o) => ({ ...o, adminNotes: null }));
      return NextResponse.json({ orders: sanitized });
    }

    return NextResponse.json(
      { error: "Login atau masukkan email pesanan untuk melihat daftar pesanan." },
      { status: 401 }
    );
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Gagal memuat pesanan." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUserFromRequest(request);
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pesanan tidak valid." },
        { status: 400 }
      );
    }

    const order = await createOrder({
      userId: user?.id ?? null,
      items: parsed.data.items,
      shippingAddress: parsed.data.shippingAddress,
      shippingMethod: parsed.data.shippingMethod,
      paymentMethod: parsed.data.paymentMethod,
      customerNotes: parsed.data.customerNotes,
    });

    return NextResponse.json(
      {
        order,
        paymentInstructions: getPaymentInstructions(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    const message = err instanceof Error ? err.message : "Gagal membuat pesanan.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
