import type {
  FigurineStyle,
  FinishingOption,
  MaterialOption,
  ShippingMethod,
  SizeOption,
} from "./types";

export const SIZE_OPTIONS: {
  id: SizeOption;
  label: string;
  description: string;
  multiplier: number;
  weightMultiplier: number;
  heightCm: number;
}[] = [
  {
    id: "10cm",
    label: "10 cm (Compact)",
    description: "Pas untuk meja kerja atau hadiah kecil",
    multiplier: 1,
    weightMultiplier: 1,
    heightCm: 10,
  },
  {
    id: "15cm",
    label: "15 cm (Standar)",
    description: "Ukuran terfavorit — detail wajah terlihat jelas",
    multiplier: 1.55,
    weightMultiplier: 1.8,
    heightCm: 15,
  },
  {
    id: "20cm",
    label: "20 cm (Display)",
    description: "Ukuran pajangan kolektor dengan kehadiran kuat",
    multiplier: 2.35,
    weightMultiplier: 3,
    heightCm: 20,
  },
];

export const MATERIAL_OPTIONS: {
  id: MaterialOption;
  label: string;
  shortLabel: string;
  description: string;
  multiplier: number;
}[] = [
  {
    id: "pla_plus",
    label: "PLA+ Filament",
    shortLabel: "PLA+",
    description: "Kokoh, ringan, ramah lingkungan. Cocok untuk dekorasi & ukuran besar.",
    multiplier: 1,
  },
  {
    id: "resin_hd",
    label: "Resin HD 8K",
    shortLabel: "Resin HD",
    description: "Permukaan sangat halus & detail tajam. Terbaik untuk figurine & wajah.",
    multiplier: 1.35,
  },
  {
    id: "resin_tough",
    label: "Resin Tough Pro",
    shortLabel: "Resin Tough",
    description: "Detail halus sekaligus tahan banting untuk miniatur & gantungan.",
    multiplier: 1.55,
  },
];

export const FINISHING_OPTIONS: {
  id: FinishingOption;
  label: string;
  description: string;
  flatFee: number;
}[] = [
  {
    id: "raw",
    label: "Raw Print (Siap Cat)",
    description: "Dibersihkan dari support & sudah UV curing, siap Anda cat sendiri.",
    flatFee: 0,
  },
  {
    id: "primer",
    label: "Amplas & Primer Abu",
    description: "Permukaan halus rapi berlapis primer matte siap pajang/cat.",
    flatFee: 45000,
  },
  {
    id: "painted",
    label: "Hand-Painted Penuh",
    description: "Dicat tangan manual oleh artist studio sesuai foto/referensi Anda.",
    flatFee: 165000,
  },
];

export const FIGURINE_STYLES: {
  id: FigurineStyle;
  label: string;
  description: string;
  basePrice: number;
  estimatedDays: number;
  baseWeightGrams: number;
}[] = [
  {
    id: "chibi",
    label: "Chibi / Cute",
    description: "Proporsi kepala besar & menggemaskan — favorit untuk kado pasangan & teman.",
    basePrice: 245000,
    estimatedDays: 6,
    baseWeightGrams: 180,
  },
  {
    id: "stylized",
    label: "Stylized Character",
    description: "Gaya animasi modern yang proporsional dan ekspresif.",
    basePrice: 315000,
    estimatedDays: 7,
    baseWeightGrams: 220,
  },
  {
    id: "bust",
    label: "Portrait Bust",
    description: "Patung dada ke atas di atas pedestal minimalis, sangat detail.",
    basePrice: 285000,
    estimatedDays: 6,
    baseWeightGrams: 240,
  },
  {
    id: "realistic",
    label: "Realistic Full Body",
    description: "Proporsi realistis menyeluruh dari kepala sampai alas pajangan.",
    basePrice: 445000,
    estimatedDays: 10,
    baseWeightGrams: 280,
  },
];

export const SHIPPING_METHODS: {
  id: ShippingMethod;
  label: string;
  courier: string;
  eta: string;
  baseRate: number;
  perKg: number;
}[] = [
  {
    id: "regular",
    label: "Reguler (Packing Kayu/Bubble Tebal)",
    courier: "JNE Reg / SiCepat",
    eta: "3–5 hari kerja",
    baseRate: 20000,
    perKg: 14000,
  },
  {
    id: "express",
    label: "Express Kilat",
    courier: "JNE YES / Anteraja Next Day",
    eta: "1–2 hari kerja",
    baseRate: 38000,
    perKg: 24000,
  },
  {
    id: "instant_jabodetabek",
    label: "Instant / Same Day (Jabodetabek)",
    courier: "GoSend / GrabExpress",
    eta: "Hari yang sama setelah selesai QC",
    baseRate: 28000,
    perKg: 0,
  },
];

export const CATALOG_CATEGORIES = [
  "Semua",
  "Karakter",
  "Miniatur",
  "Dekorasi",
  "Aksesori",
  "Hadiah",
] as const;

function roundToThousand(amount: number): number {
  return Math.round(amount / 1000) * 1000;
}

export function calculateCatalogUnitPrice(params: {
  basePrice: number;
  sizeOption: SizeOption;
  materialOption: MaterialOption;
  finishingOption: FinishingOption;
}): number {
  const size = SIZE_OPTIONS.find((s) => s.id === params.sizeOption) ?? SIZE_OPTIONS[0];
  const material =
    MATERIAL_OPTIONS.find((m) => m.id === params.materialOption) ?? MATERIAL_OPTIONS[1];
  const finishing =
    FINISHING_OPTIONS.find((f) => f.id === params.finishingOption) ?? FINISHING_OPTIONS[0];

  const base = params.basePrice * size.multiplier * material.multiplier;
  return roundToThousand(base + finishing.flatFee);
}

export function calculateCustomFigurineUnitPrice(params: {
  figurineStyle: FigurineStyle;
  sizeOption: SizeOption;
  materialOption: MaterialOption;
  finishingOption: FinishingOption;
}): number {
  const style =
    FIGURINE_STYLES.find((s) => s.id === params.figurineStyle) ?? FIGURINE_STYLES[0];
  const size = SIZE_OPTIONS.find((s) => s.id === params.sizeOption) ?? SIZE_OPTIONS[1];
  const material =
    MATERIAL_OPTIONS.find((m) => m.id === params.materialOption) ?? MATERIAL_OPTIONS[1];
  const finishing =
    FINISHING_OPTIONS.find((f) => f.id === params.finishingOption) ?? FINISHING_OPTIONS[0];

  // Custom photo sculpt includes 3D modeling fee inside basePrice
  const scaled = style.basePrice * size.multiplier * (material.multiplier / 1.15);
  return roundToThousand(scaled + finishing.flatFee);
}

export function estimateItemWeight(baseWeightGrams: number, sizeOption: SizeOption): number {
  const size = SIZE_OPTIONS.find((s) => s.id === sizeOption) ?? SIZE_OPTIONS[0];
  return Math.max(100, Math.round(baseWeightGrams * size.weightMultiplier));
}

export function calculateShippingFee(params: {
  shippingMethod: ShippingMethod;
  totalWeightGrams: number;
  province?: string;
}): { fee: number; courier: string; label: string } {
  const method =
    SHIPPING_METHODS.find((m) => m.id === params.shippingMethod) ?? SHIPPING_METHODS[0];
  const kg = Math.max(1, Math.ceil((params.totalWeightGrams + 250) / 1000)); // +250g protective box

  let zoneMultiplier = 1;
  const prov = (params.province ?? "").toLowerCase();
  if (params.shippingMethod !== "instant_jabodetabek" && prov) {
    if (
      prov.includes("papua") ||
      prov.includes("maluku") ||
      prov.includes("nusa tenggara")
    ) {
      zoneMultiplier = 1.9;
    } else if (
      prov.includes("sulawesi") ||
      prov.includes("kalimantan") ||
      prov.includes("aceh")
    ) {
      zoneMultiplier = 1.45;
    } else if (prov.includes("sumatera") || prov.includes("bali")) {
      zoneMultiplier = 1.2;
    }
  }

  const fee = roundToThousand((method.baseRate + (kg - 1) * method.perKg) * zoneMultiplier);
  return { fee, courier: method.courier, label: method.label };
}
