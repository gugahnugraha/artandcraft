import Link from "next/link";
import { ArrowRight, MapPin, Store } from "lucide-react";
import { CURATED_CREATORS } from "@/lib/creators-data";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CreatorApplyForm } from "@/components/CreatorApplyForm";

export const metadata = {
  title: "Kreator & Perajin DIY",
  description:
    "Kenali para kreator dan perajin di ekosistem artandcraft.id, atau daftarkan studio DIY Anda.",
};

export default function CreatorsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-16">
      <div className="max-w-2xl space-y-3">
        <Badge variant="accent">
          <Store className="h-3.5 w-3.5" />
          Ekosistem Perajin &amp; Kreator
        </Badge>
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Para Kreator di Balik Karya
        </h1>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          artandcraft.id bertumbuh menjadi rumah kurasi bagi studio cetak 3D,
          perajin kayu, seniman resin, hingga kreator kerajinan tangan DIY di
          seluruh Indonesia.
        </p>
      </div>

      {/* Creators Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {CURATED_CREATORS.map((creator) => (
          <Link
            key={creator.slug}
            href={`/creators/${creator.slug}`}
            className="group flex flex-col rounded-[28px] border border-line bg-surface p-6 transition-all hover:-translate-y-1 hover:border-ink/25 pedestal-shadow"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-white font-display text-lg font-bold shadow-sm"
                style={{ backgroundColor: creator.accentColor }}
              >
                {creator.name.slice(0, 2).toUpperCase()}
              </span>
              <Badge variant={creator.isActive ? "sage" : "neutral"}>
                {creator.badge}
              </Badge>
            </div>

            <h2 className="mt-5 font-display text-2xl font-bold text-ink group-hover:text-accent transition-colors">
              {creator.name}
            </h2>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-muted">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              {creator.city}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted line-clamp-3">
              {creator.bio}
            </p>

            <div className="mt-auto pt-5 border-t border-line/70 flex items-center justify-between text-xs font-semibold text-ink">
              <span className="truncate pr-2">{creator.specialty}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Join as Creator */}
      <section id="gabung" className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-4">
          <SectionHeader
            eyebrow="Gabung Jadi Kreator"
            title="Punya karya DIY atau studio kerajinan?"
            description="Daftarkan studio Anda sekarang untuk mendapatkan akses awal saat fitur multi-seller & custom request kreator dibuka penuh di artandcraft.id."
          />
          <ul className="space-y-2.5 pt-2 text-sm text-muted">
            <li>• Etalase produk kurasi dengan tampilan modern</li>
            <li>• Sistem pelacakan pesanan &amp; approval preview terintegrasi</li>
            <li>• Pembayaran &amp; manajemen pengiriman terpusat</li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <CreatorApplyForm />
        </div>
      </section>
    </div>
  );
}
