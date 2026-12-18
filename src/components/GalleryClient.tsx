"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Layers, Search, Clock } from "lucide-react";
import { CATALOG_CATEGORIES } from "@/lib/pricing";
import { formatRupiah, MATERIAL_LABELS } from "@/lib/format";
import type { CatalogModelDTO } from "@/lib/types";
import { ModelArtwork } from "./ModelArtwork";

export function GalleryClient({ models }: { models: CatalogModelDTO[] }) {
  const [category, setCategory] = useState<string>("Semua");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">(
    "featured"
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = models.filter((m) => {
      const catMatch = category === "Semua" || m.category === category;
      const qMatch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && qMatch;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.basePrice - a.basePrice);
    }
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [models, category, search, sortBy]);

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari model (naga, kucing, vas, wisuda...)"
              className="w-full rounded-full border border-line bg-canvas py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
            }
            className="rounded-full border border-line bg-canvas px-4 py-2.5 text-sm font-medium text-ink focus:border-accent focus:outline-none"
            aria-label="Urutkan model"
          >
            <option value="featured">Urutan: Rekomendasi</option>
            <option value="price_asc">Harga: Termurah</option>
            <option value="price_desc">Harga: Termahal</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATALOG_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-ink text-surface"
                    : "bg-sand text-ink hover:bg-ink/10"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-muted">
        Menampilkan <span className="font-semibold text-ink">{filtered.length}</span>{" "}
        model siap cetak
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            Model tidak ditemukan
          </p>
          <p className="mt-2 text-sm text-muted">
            Coba kata kunci lain atau unggah foto custom Anda sendiri.
          </p>
          <Link
            href="/custom"
            className="mt-5 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
          >
            Upload Foto Custom
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((model) => (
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
                <span className="absolute left-3.5 top-3.5 rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
                  {model.category}
                </span>
                {model.isFeatured && (
                  <span className="absolute right-3.5 top-3.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-white">
                    Favorit
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl font-semibold text-ink group-hover:text-accent transition-colors">
                  {model.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                  {model.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-xs font-medium text-ink">
                    <Layers className="h-3 w-3 text-accent" />
                    {MATERIAL_LABELS[model.printMaterial]}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-xs font-medium text-ink">
                    <Clock className="h-3 w-3 text-muted" />
                    ±{model.estimatedDays} hari
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between pt-5 border-t border-line/70">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-muted">
                      Mulai dari
                    </span>
                    <span className="text-lg font-bold text-ink">
                      {formatRupiah(model.basePrice)}
                    </span>
                  </div>
                  <span className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-surface group-hover:bg-accent transition-colors">
                    Pilih Model
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
