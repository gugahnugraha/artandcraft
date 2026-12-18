export interface CreatorProfile {
  slug: string;
  name: string;
  city: string;
  specialty: string;
  badge: string;
  isActive: boolean;
  accentColor: string;
  bio: string;
  highlights: string[];
}

export const CURATED_CREATORS: CreatorProfile[] = [
  {
    slug: "artandcraft-studio",
    name: "artandcraft Studio",
    city: "Jakarta Selatan",
    specialty: "Cetak 3D Resin HD 8K, PLA+ & Custom Figurine dari Foto",
    badge: "Studio Resmi • Aktif",
    isActive: true,
    accentColor: "#E14832",
    bio: "Studio utama artandcraft.id yang menggabungkan seni pahat digital 3D, pencetakan presisi tinggi (Resin 8K & PLA+), serta pewarnaan manual oleh artist studio.",
    highlights: [
      "Menerima custom figurine dari foto personal",
      "Approval preview 3D sebelum masuk mesin cetak",
      "Pengiriman aman ke seluruh Indonesia",
    ],
  },
  {
    slug: "bengkel-kayu-nusantara",
    name: "Bengkel Kayu Nusantara",
    city: "Yogyakarta",
    specialty: "Kriya Kayu Jati, Lampu Meja & Dekorasi Organik",
    badge: "Partner Kriya • Segera Hadir",
    isActive: false,
    accentColor: "#0F766E",
    bio: "Kolektif perajin kayu asal Yogyakarta yang mengolah kayu jati dan mahoni bersertifikat menjadi lampu meja estetik, organizer, dan aksesori ruang kerja.",
    highlights: [
      "Finishing minyak alami ramah lingkungan",
      "Ukiran & grafir nama custom",
      "Segera membuka etalase di artandcraft.id",
    ],
  },
  {
    slug: "atelier-resin-bandung",
    name: "Atelier Resin Bandung",
    city: "Bandung",
    specialty: "Resin Art, Diorama Meja & Keycap Artisanal",
    badge: "Partner Kreator • Segera Hadir",
    isActive: false,
    accentColor: "#4F46E5",
    bio: "Studio seni resin independen yang memadukan pigmen transparan, bunga kering, dan miniatur tematik menjadi karya seni fungsional.",
    highlights: [
      "Edisi terbatas buatan tangan (hand-poured)",
      "Kolaborasi diorama bersama studio 3D",
      "Segera membuka etalase di artandcraft.id",
    ],
  },
];

export function getCreatorBySlug(slug: string): CreatorProfile | undefined {
  return CURATED_CREATORS.find((c) => c.slug === slug);
}
