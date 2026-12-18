import type {
  FigurineStyle,
  FinishingOption,
  MaterialOption,
  OrderStatus,
  PaymentStatus,
  PreviewStatus,
} from "./types";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateId(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; colorClass: string; stepIndex: number }
> = {
  pending_payment: {
    label: "Menunggu Pembayaran",
    description: "Silakan lakukan pembayaran & unggah bukti transfer.",
    colorClass: "bg-amber-100 text-amber-800 border-amber-200",
    stepIndex: 0,
  },
  payment_verification: {
    label: "Verifikasi Pembayaran",
    description: "Bukti pembayaran sudah diterima dan sedang dicek tim studio.",
    colorClass: "bg-orange-100 text-orange-800 border-orange-200",
    stepIndex: 1,
  },
  modeling: {
    label: "Persiapan / Modeling 3D",
    description: "Foto Anda sedang dipahat menjadi model 3D atau disiapkan di slicer.",
    colorClass: "bg-sky-100 text-sky-800 border-sky-200",
    stepIndex: 2,
  },
  printing: {
    label: "Sedang Dicetak 3D",
    description: "Pesanan Anda sedang dalam proses pencetakan di studio artandcraft.",
    colorClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    stepIndex: 3,
  },
  finishing: {
    label: "Finishing & QC",
    description: "Pembersihan support, curing, pengamplasan/pengecatan & inspeksi akhir.",
    colorClass: "bg-purple-100 text-purple-800 border-purple-200",
    stepIndex: 4,
  },
  shipped: {
    label: "Dikirim",
    description: "Paket telah diserahkan ke kurir menuju alamat Anda.",
    colorClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    stepIndex: 5,
  },
  completed: {
    label: "Selesai",
    description: "Pesanan diterima dengan baik. Terima kasih telah mencetak di artandcraft!",
    colorClass: "bg-green-100 text-green-900 border-green-300",
    stepIndex: 6,
  },
  cancelled: {
    label: "Dibatalkan",
    description: "Pesanan telah dibatalkan.",
    colorClass: "bg-stone-200 text-stone-700 border-stone-300",
    stepIndex: -1,
  },
};

export const ORDER_TIMELINE_STEPS: OrderStatus[] = [
  "pending_payment",
  "payment_verification",
  "modeling",
  "printing",
  "finishing",
  "shipped",
  "completed",
];

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; colorClass: string }
> = {
  unpaid: { label: "Belum Bayar", colorClass: "bg-amber-50 text-amber-800 border-amber-200" },
  pending_verification: {
    label: "Menunggu Verifikasi",
    colorClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
  paid: { label: "Lunas", colorClass: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  failed: { label: "Gagal", colorClass: "bg-rose-50 text-rose-800 border-rose-200" },
  refunded: { label: "Refund", colorClass: "bg-stone-100 text-stone-700 border-stone-200" },
};

export const MATERIAL_LABELS: Record<MaterialOption, string> = {
  pla_plus: "PLA+ Filament",
  resin_hd: "Resin HD 8K",
  resin_tough: "Resin Tough Pro",
};

export const FINISHING_LABELS: Record<FinishingOption, string> = {
  raw: "Raw Print",
  primer: "Primer Abu",
  painted: "Hand-Painted",
};

export const STYLE_LABELS: Record<FigurineStyle, string> = {
  chibi: "Chibi / Cute",
  stylized: "Stylized",
  bust: "Portrait Bust",
  realistic: "Realistic Full Body",
};

export const PREVIEW_STATUS_META: Record<
  PreviewStatus,
  { label: string; colorClass: string }
> = {
  none: {
    label: "Belum Ada Preview",
    colorClass: "bg-stone-100 text-stone-700 border-stone-200",
  },
  pending_approval: {
    label: "Menunggu Persetujuan Anda",
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  approved: {
    label: "Disetujui untuk Cetak",
    colorClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  revision_requested: {
    label: "Revisi Diminta",
    colorClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
};
