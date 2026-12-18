import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Layers,
  PackageCheck,
  Palette,
  Printer,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { listCatalogModels } from "@/lib/repository";
import { formatRupiah } from "@/lib/format";
import { MATERIAL_LABELS } from "@/lib/format";
import { ModelArtwork } from "@/components/ModelArtwork";

async function FeaturedModelsGrid() {
  const models = await listCatalogModels({ featuredOnly: true });
  const shown = models.slice(0, 6);

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((model) => (
        <Link
          key={model.id}
          href={`/gallery/${model.slug}`}
          className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-all hover:-translate-y-1 hover:border-ink/25 pedestal-shadow"
        >
          <div className="relative aspect-[4/3] overflow-hidden border-b border-line">
            <ModelArtwork
              motif={model.motif}
              accentColor={model.accentColor}
              thumbnailUrl={model.thumbnailUrl}
              alt={model.title}
              className="transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute left-3.5 top-3.5 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-sm border border-line">
              {model.category}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-ink group-hover:text-accent transition-colors">
                {model.title}
              </h3>
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-muted leading-relaxed">
              {model.description}
            </p>
            <div className="mt-auto flex items-center justify-between pt-5 border-t border-line/70">
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-muted">
                  Mulai dari
                </span>
                <span className="text-lg font-bold text-ink">
                  {formatRupiah(model.basePrice)}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink">
                <Layers className="h-3.5 w-3.5 text-accent" />
                {MATERIAL_LABELS[model.printMaterial]}
              </span>
            </div>
          </div>
        </Link>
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
          className="h-80 rounded-3xl border border-line bg-sand/60 animate-pulse"
        />
      ))}
    </div>
  );
}

const STEPS = [
  {
    number: "01",
    icon: Camera,
    title: "Upload Foto atau Pilih Model",
    desc: "Unggah foto personal untuk dipahat jadi figurine custom, atau pilih langsung dari galeri model siap cetak kami.",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Checkout & Pembayaran",
    desc: "Atur ukuran, material Resin/PLA+, finishing, lalu lakukan pembayaran mudah via Transfer Bank / QRIS.",
  },
  {
    number: "03",
    icon: Printer,
    title: "Cetak 3D & Finishing",
    desc: "Tim studio mencetak dengan presisi tinggi, melakukan UV curing, pembersihan support, primer, hingga cat tangan.",
  },
  {
    number: "04",
    icon: Truck,
    title: "Packing Aman & Kirim",
    desc: "Dikemas berlapis bubble wrap & kotak pelindung, lalu dikirim ke alamat Anda lengkap dengan nomor resi.",
  },
];

const MATERIALS = [
  {
    name: "PLA+ Filament",
    badge: "Kuat & Ekonomis",
    bestFor: "Vas, kap lampu, dekorasi meja, dan ukuran display besar (15–20 cm).",
    surface: "Matte rapi dengan layer halus",
    priceTag: "Harga paling hemat",
  },
  {
    name: "Resin HD 8K",
    badge: "Paling Populer",
    bestFor: "Custom figurine dari foto, wajah detail, karakter chibi, dan miniatur.",
    surface: "Sangat halus, detail tajam tanpa garis layer terlihat",
    priceTag: "Standar kualitas kolektor",
  },
  {
    name: "Hand-Painted Finish",
    badge: "Siap Pajang",
    bestFor: "Kado spesial, wisuda, pasangan, dan koleksi eksklusif.",
    surface: "Primer halus + cat akrilik manual oleh artist studio",
    priceTag: "+Rp165.000 per item",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* HERO */}
      <section className="studio-grid border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1.5 text-xs font-semibold text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Jasa Cetak 3D Personal &amp; Studio Figurine — artandcraft.id
            </span>

            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
              Wujudkan foto momen terbaik menjadi{" "}
              <span className="text-accent">figurine 3D nyata.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Upload foto Anda untuk diubah menjadi figurine custom yang unik, atau
              pilih koleksi model siap cetak di galeri kami. Kami cetak dengan Resin
              HD &amp; PLA+, rapikan detailnya, dan kirim aman ke rumah Anda.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <Link
                href="/custom"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-accent-dark transition-colors"
              >
                <Camera className="h-4 w-4" />
                Upload Foto Jadi Figurine
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/gallery"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 bg-surface px-6 py-3.5 text-sm font-semibold text-ink hover:bg-sand transition-colors"
              >
                Jelajahi Galeri Model
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-line/80 max-w-lg">
              <div>
                <p className="font-display text-2xl font-semibold text-ink">8K</p>
                <p className="text-xs text-muted">Resolusi Resin HD</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-ink">3–7</p>
                <p className="text-xs text-muted">Hari Kerja Cetak</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-ink">100%</p>
                <p className="text-xs text-muted">Packing Protektif</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-[32px] border border-line bg-surface p-4 pedestal-shadow">
              <div className="aspect-square overflow-hidden rounded-[24px] border border-line">
                <ModelArtwork
                  motif="chibi"
                  accentColor="#C2593A"
                  alt="Contoh figurine 3D studio artandcraft"
                />
              </div>

              <div className="mt-4 flex items-center justify-between px-2 pb-1">
                <div>
                  <p className="text-xs font-medium text-muted">Pilihan Terpopuler</p>
                  <p className="font-display text-lg font-semibold text-ink">
                    Custom Chibi Figurine 15cm
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Mulai</p>
                  <p className="text-base font-bold text-accent">Rp245rb</p>
                </div>
              </div>

              {/* Floating badge */}
              <div className="absolute -left-4 top-8 hidden sm:flex items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 py-2 shadow-md">
                <CheckCircle2 className="h-4 w-4 text-sage" />
                <span className="text-xs font-semibold text-ink">
                  Foto → Model 3D → Cetak
                </span>
              </div>
              <div className="absolute -right-3 bottom-24 hidden sm:flex items-center gap-2 rounded-2xl border border-line bg-ink px-3.5 py-2 text-surface shadow-md">
                <Palette className="h-4 w-4 text-amber-300" />
                <span className="text-xs font-semibold">Opsi Hand-Painted</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DUAL PATH */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/custom"
            className="group relative overflow-hidden rounded-3xl border border-line bg-ink p-8 text-surface transition-all hover:-translate-y-0.5 pedestal-shadow"
          >
            <div className="relative z-10 max-w-sm space-y-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-white">
                <Camera className="h-5 w-5" />
              </span>
              <h2 className="font-display text-3xl font-semibold text-white">
                Custom dari Foto Personal
              </h2>
              <p className="text-sm leading-relaxed text-surface/75">
                Cocok untuk hadiah ulang tahun, wisuda, pasangan, atau figur diri
                sendiri. Cukup unggah 1–3 foto, pilih gaya (Chibi, Stylized, Bust,
                atau Realistic), kami urus sisanya.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 group-hover:gap-2.5 transition-all">
                Mulai Upload Foto <ArrowRight className="h-4 w-4" />
              </span>
            </div>
            <div className="pointer-events-none absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-accent/25 blur-2xl" />
          </Link>

          <Link
            href="/gallery"
            className="group relative overflow-hidden rounded-3xl border border-line bg-sand p-8 text-ink transition-all hover:-translate-y-0.5 pedestal-shadow"
          >
            <div className="relative z-10 max-w-sm space-y-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-surface">
                <PackageCheck className="h-5 w-5" />
              </span>
              <h2 className="font-display text-3xl font-semibold text-ink">
                Pilih dari Galeri Model
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Ingin lebih cepat? Jelajahi koleksi model 3D siap cetak — mulai dari
                miniatur karakter, vas minimalis, kap lampu, hingga gantungan kunci.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent group-hover:gap-2.5 transition-all">
                Buka Galeri Model <ArrowRight className="h-4 w-4" />
              </span>
            </div>
            <div className="pointer-events-none absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-sage/15 blur-2xl" />
          </Link>
        </div>
      </section>

      {/* FEATURED GALLERY */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Koleksi Pilihan
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Model 3D Siap Cetak
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent transition-colors"
          >
            Lihat semua model <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<FeaturedSkeleton />}>
          <FeaturedModelsGrid />
        </Suspense>
      </section>

      {/* HOW IT WORKS */}
      <section className="mt-12 border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Alur Pemesanan
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Dari layar ke genggaman dalam 4 langkah
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="rounded-3xl border border-line bg-canvas p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-ink">
                      <Icon className="h-5 w-5 text-accent" />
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

      {/* MATERIALS GUIDE */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-10 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Material &amp; Finishing
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Pilih kualitas cetak sesuai kebutuhan Anda
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {MATERIALS.map((mat) => (
            <div
              key={mat.name}
              className="flex flex-col rounded-3xl border border-line bg-surface p-6 pedestal-shadow"
            >
              <span className="w-fit rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink">
                {mat.badge}
              </span>
              <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
                {mat.name}
              </h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                {mat.bestFor}
              </p>
              <div className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
                <p className="text-ink">
                  <span className="font-semibold">Hasil permukaan:</span>{" "}
                  <span className="text-muted">{mat.surface}</span>
                </p>
                <p className="font-semibold text-accent">{mat.priceTag}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA FOOTER */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-[32px] border border-line bg-sand px-6 py-12 text-center sm:px-12">
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Sudah punya foto atau ide yang ingin dicetak?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Mulai buat pesanan custom Anda sekarang, pantau status pengerjaan
            langsung dari kode pesanan, dan terima hasil cetak berkualitas di
            rumah Anda.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/custom"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-white hover:bg-accent-dark transition-colors"
            >
              Upload Foto Sekarang <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/orders"
              className="inline-flex items-center justify-center rounded-full border border-ink/20 bg-surface px-7 py-3.5 text-sm font-semibold text-ink hover:bg-canvas transition-colors"
            >
              Lacak Pesanan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
