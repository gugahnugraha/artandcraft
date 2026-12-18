import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPaymentInstructions } from "@/lib/payment";
import { getOrderByCode } from "@/lib/repository";
import { OrderTrackingClient } from "@/components/OrderTrackingClient";

async function OrderLoader({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = await getOrderByCode(code);
  if (!order) notFound();

  return (
    <OrderTrackingClient
      initialOrder={{ ...order, adminNotes: null }}
      paymentInstructions={getPaymentInstructions()}
    />
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-muted">
          Memuat detail pesanan...
        </div>
      }
    >
      <OrderLoader params={params} />
    </Suspense>
  );
}
