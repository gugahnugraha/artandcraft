import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Eye,
  Hammer,
  Layers,
  Palette,
  Printer,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { listCatalogModels } from "@/lib/repository";
import { ModelArtwork } from "@/components/ModelArtwork";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

async function FeaturedModelsGrid() {
  const models = await listCatalogModels({ featuredOnly: true });
  const shown = models.slice(0, 6);

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((model) => (
        <ProductCard key={model.id} model={model} />
      ))}
    </div>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-88 rounded-[26px] border border-line bg-sand/60 animate-pulse"
        />
      ))}
    </div>
  );
}

const CRAFT_VERTICALS = [
  {
    name: "Cetak 3D & Figurine",
    desc: "Figurine custom dari foto, miniatur koleksi, dan model presisi Resin HD.",
    status: "Aktif",
    href: "/custom",
    icon: Printer,
  },
  {
    name: "Dekorasi & Home Living",
    desc: "Vas geometris, kap lampu origami, dan aksesori ruang bergaya modern.",
    status: "Aktif",
    href: "/gallery",
    icon: Sparkles,
  },
  {
    name: "Hadiah & Kenang-kenangan",
    desc: "Kado wisuda, ulang tahun, dan suvenir personal dengan finishing tangan.",
    status: "Aktif",
    href: "/gallery",
    icon: Palette,
  },
  {
    name: "Resin Art & Diorama",
    desc: "Karya tuang resin, diorama meja, dan kerajinan custom perajin independen.",
    status: "Segera",
    href: "/gallery",
    icon: Layers,
  },
  {
    name: "Kayu, Kulit & Keramik",
    desc: "Produk kriya buatan tangan dari bengkel perajin lokal terkurasi.",
    status: "Segera",
    href: "/gallery",
    icon: Hammer,
  },
  {
    name: "Etalase Perajin DIY",
    desc: "Buka toko karya DIY Anda dan jangkau kolektor di seluruh Indonesia.",
    status: "Segera",
    href: "/creators",
    icon: Store,
  },
];

const STEPS = [
  {
    number: "01",
    icon: Camera,
    title: "Pilih Karya atau Upload Ide",
    desc: "Jelajahi katalog karya siap buat, atau unggah foto referensi Anda untuk dibuatkan pesanan custom.",
  },
  {
    number: "02",
    icon: Eye,
    title: "Review & Setujui Preview",
    desc: "Untuk pesanan custom, Anda dapat meninjau preview desain 3D sebelum masuk tahap produksi.",
  },
  {
    number: "03",
    icon: Palette,
    title: "Produksi & Finishing Detail",
    desc: "Studio kami memproduksi dengan material pilihan (Resin HD 8K / PLA+) hingga pewarnaan tangan.",
  },
  {
    number: "04",
    icon: Truck,
    title: "Packing Protektif & Kirim",
    desc: "Setiap karya dikemas aman dan dikirim ke seluruh Indonesia lengkap dengan resi pelacakan.",
  },
];

const STANDARDS = [
  {
    name: "Material Kelas Studio",
    badge: "Resin HD 8K & PLA+",
    desc: "Setiap karya dicetak menggunakan material terkalibrasi agar permukaan halus, kokoh, dan awet dipajang.",
    highlight: "Akurasi detail hingga mikron",
  },
  {
    name: "Sentuhan Akhir Perajin",
    badge: "Raw • Primer • Hand-Painted",
    desc: "Pilih hasil mentah siap hobi, berlapis primer matte rapi, atau dicat manual oleh artist studio.",
    highlight: "Dikerjakan teliti per pesanan",
  },
  {
    name: "Ekosistem Kreator Lokal",
    badge: "Visi Marketplace DIY",
    desc: "Fondasi platform dirancang untuk menghubungkan perajin kayu, resin, keramik, hingga ilustrator DIY.",
    highlight: "Terbuka untuk kolaborasi kreator",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* HERO BENTO */}
      <section className="studio-grid border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="accent">
              <Compass className="h-3.5 w-3.5" />
              Crafted by Hand &amp; Tech — artandcraft.id
            </Badge>

            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[62px]">
              Wujudkan imajinasi jadi{" "}
              <span className="craft-gradient-text">karya nyata.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Dari tangan perajin hingga presisi 3D — temukan kurasi karya seni DIY,
              dekorasi estetik, dan figurine custom dari foto personal Anda.
              Transparan dari tahap preview desain hingga tiba di genggaman.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <ButtonLink href="/gallery" size="lg" variant="secondary">
                Jelajahi Katalog Karya
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/custom" size="lg" variant="primary">
                <Camera className="h-4 w-4" />
                Buat Custom dari Foto
              </ButtonLink>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-line/90 pt-6 max-w-lg">
              <div>
                <p className="font-display text-2xl font-bold text-ink">8K</p>
                <p className="text-xs text-muted">Presisi Resin Studio</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-sage">100%</p>
                <p className="text-xs text-muted">Approval Preview 3D</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-accent">DIY</p>
                <p className="text-xs text-muted">Ekosistem Perajin</p>
              </div>
            </div>
          </div>

          {/* Right Bento Showcase */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3.5">
              <Link
                href="/custom"
                className="group col-span-2 relative overflow-hidden rounded-[28px] border border-line bg-surface p-3.5 pedestal-shadow transition-all hover:-translate-y-0.5 hover:border-accent/40"
              >
                <div className="aspect-[16/10] overflow-hidden rounded-[20px] border border-line/80">
                  <ModelArtwork
                    motif="chibi"
                    accentColor="#E14832"
                    alt="Layanan Custom Figurine dari Foto"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between px-1.5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                      Layanan Unggulan
                    </p>
                    <p className="font-display text-lg font-bold text-ink">
                      Custom Figurine dari Foto
                    </p>
                  </div>
                  <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
                    Mulai Rp245rb
                  </span>
                </div>
              </Link>

              <Link
                href="/gallery"
                className="group rounded-[24px] border border-line bg-surface p-4 pedestal-shadow transition-all hover:-translate-y-0.5 hover:border-sage/40"
              >
                <div className="aspect-square overflow-hidden rounded-2xl border border-line/70 mb-3">
                  <ModelArtwork
                    motif="vase"
                    accentColor="#0F766E"
                    alt="Dekorasi Minimalis"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="text-xs font-bold text-ink">Dekorasi &amp; Kriya</p>
                <p className="text-[11px] text-sage font-medium mt-0.5">Siap dipesan</p>
              </Link>

              <Link
                href="/orders/AC-DEMO-2026"
                className="group flex flex-col justify-between rounded-[24px] border border-indigo-950/30 bg-gradient-to-br from-ink via-[#1b1f36] to-[#312e81] p-4 text-surface pedestal-shadow transition-all hover:-translate-y-0.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-pink-500 text-white shadow-sm">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div className="space-y-1.5 mt-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                    Transparan
                  </p>
                  <p className="font-display text-base font-bold leading-snug text-white">
                    Approval Preview sebelum cetak
                  </p>
                  <p className="text-[11px] text-surface/75">
                    Cek demo pelacakan →
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CRAFT VERTICALS / MARKETPLACE CATEGORIES */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeader
          eyebrow="Ekosistem Kategori"
          title="Satu platform untuk beragam karya kreatif"
          description="Saat ini layanan Cetak 3D & Custom Figurine sudah aktif penuh. Kategori kriya dan lapak perajin DIY lainnya sedang disiapkan bertahap."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CRAFT_VERTICALS.map((item) => {
            const Icon = item.icon;
            const isActive = item.status === "Aktif";
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex items-start gap-4 rounded-3xl border p-5 transition-all ${
                  isActive
                    ? "border-line bg-surface hover:border-ink/25 hover:-translate-y-0.5 pedestal-shadow"
                    : "border-line/70 bg-sand/40 opacity-85 hover:opacity-100"
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                    isActive
                      ? "bg-accent/12 text-accent"
                      : "bg-surface text-muted border border-line"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-ink group-hover:text-accent transition-colors">
                      {item.name}
                    </h3>
                    <Badge variant={isActive ? "sage" : "neutral"}>
                      {item.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED CATALOG */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <SectionHeader
          eyebrow="Kurasi Pilihan"
          title="Karya siap produksi di studio"
          description="Pilih model dari katalog, atur ukuran serta material yang Anda inginkan, dan kami produksi khusus untuk Anda."
          actionHref="/gallery"
          actionLabel="Lihat semua katalog"
        />

        <div className="mt-8">
          <Suspense fallback={<FeaturedSkeleton />}>
            <FeaturedModelsGrid />
          </Suspense>
        </div>
      </section>

      {/* DUAL PATH */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/custom"
            className="group relative overflow-hidden rounded-[32px] border border-indigo-950/20 bg-gradient-to-br from-ink via-[#181b2e] to-[#2e1065] p-8 sm:p-10 text-surface transition-all hover:-translate-y-0.5 pedestal-shadow"
          >
            <div className="relative z-10 max-w-md space-y-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-pink-500 text-white shadow-sm">
                <Camera className="h-5 w-5" />
              </span>
              <h2 className="font-display text-3xl font-bold text-white">
                Punya Ide atau Foto Sendiri?
              </h2>
              <p className="text-sm leading-relaxed text-surface/80">
                Unggah foto personal Anda untuk dijadikan figurine custom. Kami
                kirimkan preview model 3D untuk Anda setujui sebelum dicetak.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-300 group-hover:gap-2.5 transition-all">
                Mulai Pesan Custom <ArrowRight className="h-4 w-4" />
              </span>
            </div>
            <div className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 rounded-full bg-accent/30 blur-3xl" />
          </Link>

          <Link
            href="/gallery"
            className="group relative overflow-hidden rounded-[32px] border border-line bg-gradient-to-br from-surface via-sand/70 to-teal-50/70 p-8 sm:p-10 text-ink transition-all hover:-translate-y-0.5 pedestal-shadow"
          >
            <div className="relative z-10 max-w-md space-y-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-white shadow-sm">
                <Store className="h-5 w-5" />
              </span>
              <h2 className="font-display text-3xl font-bold text-ink">
                Jelajahi Marketplace Katalog
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Temukan karakter, miniatur, dekorasi meja, hingga hadiah unik siap
                cetak dengan pilihan material dan finishing yang fleksibel.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage group-hover:gap-2.5 transition-all">
                Buka Katalog Karya <ArrowRight className="h-4 w-4" />
              </span>
            </div>
            <div className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 rounded-full bg-sage/20 blur-3xl" />
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeader
            eyebrow="Alur Kerja"
            title="Proses terstruktur dari ide hingga tiba di rumah"
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="rounded-3xl border border-line bg-canvas p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface border border-line text-accent">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-2xl font-semibold text-line">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* STANDARDS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeader
          eyebrow="Standar Kualitas"
          title="Dibangun untuk kolektor, penikmat seni, dan perajin"
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STANDARDS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col rounded-[28px] border border-line bg-surface p-7 pedestal-shadow"
            >
              <Badge variant="neutral" className="w-fit">
                {item.badge}
              </Badge>
              <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
                {item.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.desc}
              </p>
              <div className="mt-auto pt-6">
                <p className="border-t border-line pt-4 text-xs font-semibold text-accent flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  {item.highlight}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA FOOTER */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-[36px] border border-line bg-sand/80 px-6 py-14 text-center sm:px-12">
          <Badge variant="outline" className="mb-4">
            artandcraft.id
          </Badge>
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Siap memesan karya unik atau figurine custom pertama Anda?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Mulai dari katalog karya atau unggah foto personal Anda sekarang, dan
            pantau progres produksinya secara transparan.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/custom" size="lg" variant="primary">
              Buat Custom dari Foto
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/orders" size="lg" variant="outline">
              Lacak Pesanan
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
