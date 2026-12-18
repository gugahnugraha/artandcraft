"use client";

import { useMemo, useState } from "react";
import { Compass, Search } from "lucide-react";
import { CATALOG_CATEGORIES } from "@/lib/pricing";
import type { CatalogModelDTO } from "@/lib/types";
import { EmptyState } from "./ui/EmptyState";
import { ProductCard } from "./ui/ProductCard";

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
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-[28px] border border-line bg-surface p-4 sm:p-5 pedestal-shadow">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari karya (figurine, vas, lampu, naga, kado...)"
              className="w-full rounded-full border border-line bg-canvas py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
            }
            className="rounded-full border border-line bg-canvas px-4 py-2.5 text-sm font-medium text-ink focus:border-accent focus:outline-none"
            aria-label="Urutkan karya"
          >
            <option value="featured">Urutan: Kurasi Pilihan</option>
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
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-ink text-surface shadow-xs"
                    : "bg-sand/70 text-ink hover:bg-sand"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-muted">
        <p>
          Menampilkan <span className="font-semibold text-ink">{filtered.length}</span>{" "}
          karya terkurasi
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-6 w-6" />}
          title="Karya belum ditemukan"
          description="Coba kata kunci atau kategori lain, atau buat pesanan custom dari foto personal Anda sendiri."
          actionHref="/custom"
          actionLabel="Buat Karya Custom"
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((model) => (
            <ProductCard key={model.id} model={model} />
          ))}
        </div>
      )}
    </div>
  );
}
