import { Suspense } from "react";
import Link from "next/link";
import { Camera } from "lucide-react";
import { listCatalogModels } from "@/lib/repository";
import { GalleryClient } from "@/components/GalleryClient";

export const metadata = {
  title: "Galeri Model 3D Siap Cetak",
  description: "Pilih koleksi model 3D figurine, miniatur, dekorasi, dan hadiah siap cetak.",
};

async function GalleryLoader() {
  const models = await listCatalogModels();
  return <GalleryClient models={models} />;
}

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Katalog Studio
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-ink">
            Galeri Model Siap Cetak
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
            Pilih model favorit Anda, sesuaikan ukuran, material Resin/PLA+, serta
            opsi finishing. Kami cetak sesuai pesanan Anda.
          </p>
        </div>

        <Link
          href="/custom"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark transition-colors shrink-0"
        >
          <Camera className="h-4 w-4" />
          Punya Foto Sendiri?
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl border border-line bg-sand/60 animate-pulse"
              />
            ))}
          </div>
        }
      >
        <GalleryLoader />
      </Suspense>
    </div>
  );
}
