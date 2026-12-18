import type { PaymentInstructions } from "./types";

export function getPaymentInstructions(): PaymentInstructions {
  const provider =
    process.env.PAYMENT_PROVIDER?.trim() === "midtrans" &&
    process.env.MIDTRANS_SERVER_KEY?.trim()
      ? "midtrans"
      : "manual";

  return {
    provider,
    bankName: process.env.BANK_NAME?.trim() || "BCA",
    accountNumber: process.env.BANK_ACCOUNT_NUMBER?.trim() || "1234567890",
    accountHolder: process.env.BANK_ACCOUNT_HOLDER?.trim() || "artandcraft Studio",
    whatsappAdmin: process.env.WHATSAPP_ADMIN?.trim() || "6281234567890",
  };
}
