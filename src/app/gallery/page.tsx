import { Suspense } from "react";
import { Camera } from "lucide-react";
import { listCatalogModels } from "@/lib/repository";
import { GalleryClient } from "@/components/GalleryClient";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = {
  title: "Katalog Karya & Model 3D",
  description:
    "Jelajahi katalog karya seni DIY, dekorasi rumah, miniatur, dan figurine siap produksi di artandcraft.id.",
};

async function GalleryLoader() {
  const models = await listCatalogModels();
  return <GalleryClient models={models} />;
}

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-xl">
          <Badge variant="accent">Marketplace &amp; Katalog Studio</Badge>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Katalog Karya Siap Produksi
          </h1>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Pilih karya pilihan Anda, sesuaikan dimensi, material, serta sentuhan
            finishing. Saat ini didukung produksi cetak 3D studio, dengan kategori
            perajin DIY lainnya segera hadir.
          </p>
        </div>

        <ButtonLink href="/custom" size="lg" variant="primary" className="shrink-0">
          <Camera className="h-4 w-4" />
          Buat Custom dari Foto
        </ButtonLink>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-88 rounded-[26px] border border-line bg-sand/60 animate-pulse"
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
