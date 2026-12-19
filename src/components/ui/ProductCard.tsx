import Link from "next/link";
import { ArrowUpRight, Clock, Layers } from "lucide-react";
import { formatRupiah, MATERIAL_LABELS } from "@/lib/format";
import type { CatalogModelDTO } from "@/lib/types";
import { ModelArtwork } from "@/components/ModelArtwork";
import { Badge } from "./Badge";

export function ProductCard({ model }: { model: CatalogModelDTO }) {
  return (
    <Link
      href={`/gallery/${model.slug}`}
      className="group flex flex-col overflow-hidden rounded-[26px] border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-[0_18px_40px_-16px_rgba(20,20,19,0.14)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line/80 bg-sand/40">
        <ModelArtwork
          motif={model.motif}
          accentColor={model.accentColor}
          thumbnailUrl={model.thumbnailUrl}
          alt={model.title}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5">
          <Badge variant="outline">{model.category}</Badge>
          {model.isFeatured && <Badge variant="dark">Pilihan</Badge>}
        </div>

        <span className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-ink opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted">
          <span className="truncate">{model.creatorName || "artandcraft Studio"}</span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Clock className="h-3 w-3" />±{model.estimatedDays} hari
          </span>
        </div>

        <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-ink group-hover:text-accent transition-colors">
          {model.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
          {model.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-line/70 pt-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
              Mulai dari
            </span>
            <span className="text-lg font-bold tracking-tight text-ink">
              {formatRupiah(model.basePrice)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-sand/80 px-3 py-1.5 text-xs font-semibold text-ink">
            <Layers className="h-3.5 w-3.5 text-accent" />
            {MATERIAL_LABELS[model.printMaterial]}
          </span>
        </div>
      </div>
    </Link>
  );
}
