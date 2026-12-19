import type { CatalogModelDTO, ModelMotif, MaterialOption } from "@/lib/types";

export interface SeedModel {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  basePrice: number;
  defaultHeightCm: number;
  estimatedDays: number;
  weightGrams: number;
  printMaterial: MaterialOption;
  accentColor: string;
  motif: ModelMotif;
  tags: string[];
  isFeatured: boolean;
}

export const SEED_MODELS: SeedModel[] = [
  {
    id: "mdl-kucing-astronot",
    slug: "kucing-astronot-mini",
    title: "Kucing Astronot Mini",
    description:
      "Figurine kucing menggemaskan dengan helm antariksa kaca lengkung dan alas permukaan bulan bertekstur. Sempurna untuk penghias meja kerja atau hadiah pecinta kucing.",
    category: "Karakter",
    basePrice: 125000,
    defaultHeightCm: 10,
    estimatedDays: 3,
    weightGrams: 180,
    printMaterial: "resin_hd",
    accentColor: "#C2593A",
    motif: "chibi",
    tags: ["lucu", "hewan", "meja kerja", "kado"],
    isFeatured: true,
  },
  {
    id: "mdl-naga-nusantara",
    slug: "naga-penjaga-nusantara",
    title: "Naga Penjaga Nusantara",
    description:
      "Miniatur naga berlapis sisik tajam dengan pose melingkar di atas batu karang. Dicetak menggunakan Resin HD 8K untuk menonjolkan detail tanduk dan sayapnya.",
    category: "Miniatur",
    basePrice: 215000,
    defaultHeightCm: 15,
    estimatedDays: 5,
    weightGrams: 310,
    printMaterial: "resin_hd",
    accentColor: "#2D6A4F",
    motif: "dragon",
    tags: ["fantasi", "koleksi", "detail tinggi", "resin"],
    isFeatured: true,
  },
  {
    id: "mdl-vas-gelombang",
    slug: "vas-ripple-terracotta",
    title: "Vas Ripple Minimalis",
    description:
      "Vas bunga modern bergelombang organik bergaya skandinavia-tropis. Dicetak solid memakai PLA+ matte yang ringan, kokoh, dan cocok untuk bunga kering.",
    category: "Dekorasi",
    basePrice: 95000,
    defaultHeightCm: 15,
    estimatedDays: 3,
    weightGrams: 240,
    printMaterial: "pla_plus",
    accentColor: "#B5654D",
    motif: "vase",
    tags: ["home decor", "minimalis", "estetik", "pla+"],
    isFeatured: true,
  },
  {
    id: "mdl-mecha-sentinel",
    slug: "mecha-sentinel-07",
    title: "Mecha Sentinel 07",
    description:
      "Robot tempur bergaya mecha klasik dengan panel armor berlapis dan pedestal hangar. Cocok untuk kolektor sci-fi atau proyek painting diorama.",
    category: "Miniatur",
    basePrice: 240000,
    defaultHeightCm: 15,
    estimatedDays: 5,
    weightGrams: 340,
    printMaterial: "resin_tough",
    accentColor: "#3D5A80",
    motif: "mecha",
    tags: ["robot", "sci-fi", "gunpla", "kolektor"],
    isFeatured: true,
  },
  {
    id: "mdl-bust-klasik",
    slug: "bust-sculpt-klasik",
    title: "Patung Bust Klasik",
    description:
      "Bust figur klasik di atas alas kolom persegi bergaya galeri seni. Tampak elegan dengan finishing primer abu matte atau raw print warna marmer.",
    category: "Dekorasi",
    basePrice: 175000,
    defaultHeightCm: 15,
    estimatedDays: 4,
    weightGrams: 290,
    printMaterial: "resin_hd",
    accentColor: "#6B5E54",
    motif: "bust",
    tags: ["seni", "patung", "estetik", "galeri"],
    isFeatured: false,
  },
  {
    id: "mdl-lampu-bulan",
    slug: "kap-lampu-origami",
    title: "Kap Lampu Lipat Origami",
    description:
      "Lampu meja geometris dengan pola lipatan yang memendarkan cahaya hangat secara lembut. Sudah dirancang presisi untuk soket LED standar (bohlam dijual terpisah).",
    category: "Dekorasi",
    basePrice: 145000,
    defaultHeightCm: 18,
    estimatedDays: 4,
    weightGrams: 260,
    printMaterial: "pla_plus",
    accentColor: "#D4A359",
    motif: "lamp",
    tags: ["lampu", "interior", "hangat", "modern"],
    isFeatured: true,
  },
  {
    id: "mdl-couple-chibi",
    slug: "standee-couple-wisuda",
    title: "Figurine Wisuda Minimalis",
    description:
      "Model karakter wisuda lengkap dengan toga dan gulungan ijazah. Bisa disesuaikan warna selempang atau nama pada alas pajangan melalui catatan pesanan.",
    category: "Hadiah",
    basePrice: 185000,
    defaultHeightCm: 12,
    estimatedDays: 4,
    weightGrams: 210,
    printMaterial: "resin_hd",
    accentColor: "#8C4A32",
    motif: "figurine",
    tags: ["wisuda", "kado", "pasangan", "spesial"],
    isFeatured: true,
  },
  {
    id: "mdl-gantungan-nama",
    slug: "keychain-helm-custom",
    title: "Gantungan Kunci Helm Mini",
    description:
      "Aksesori gantungan kunci berbentuk helm retro kompak yang dicetak dengan Resin Tough agar kuat dan tahan gores saat digunakan sehari-hari.",
    category: "Aksesori",
    basePrice: 45000,
    defaultHeightCm: 6,
    estimatedDays: 2,
    weightGrams: 60,
    printMaterial: "resin_tough",
    accentColor: "#4A6B61",
    motif: "keychain",
    tags: ["gantungan", "souvenir", "murah", "unik"],
    isFeatured: false,
  },
];

export function buildSeedModelDTOs(): CatalogModelDTO[] {
  const now = new Date().toISOString();
  return SEED_MODELS.map((m) => ({
    ...m,
    thumbnailKey: null,
    thumbnailUrl: null,
    modelFileKey: null,
    creatorId: null,
    creatorName: "artandcraft Studio",
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }));
}
