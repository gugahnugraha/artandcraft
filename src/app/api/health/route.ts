import { getDataSourceMode } from "@/lib/repository";
import { getStorageDriver } from "@/lib/storage";
import { getPaymentInstructions } from "@/lib/payment";

export async function GET() {
  const payment = getPaymentInstructions();
  return Response.json({
    ok: true,
    app: "artandcraft",
    database: getDataSourceMode(),
    objectStorage: getStorageDriver(),
    paymentProvider: payment.provider,
    timestamp: new Date().toISOString(),
  });
}
