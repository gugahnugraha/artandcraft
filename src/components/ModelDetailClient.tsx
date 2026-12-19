"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatRupiah } from "@/lib/format";
import {
  calculateCatalogUnitPrice,
  estimateItemWeight,
  FINISHING_OPTIONS,
  MATERIAL_OPTIONS,
  SIZE_OPTIONS,
} from "@/lib/pricing";
import type {
  CatalogModelDTO,
  FinishingOption,
  MaterialOption,
  SizeOption,
} from "@/lib/types";
import { ModelArtwork } from "./ModelArtwork";
import { ScaleComparison } from "./ScaleComparison";

export function ModelDetailClient({ model }: { model: CatalogModelDTO }) {
  const router = useRouter();
  const { addItem } = useCart();

  const [sizeOption, setSizeOption] = useState<SizeOption>("10cm");
  const [materialOption, setMaterialOption] = useState<MaterialOption>(
    model.printMaterial
  );
  const [finishingOption, setFinishingOption] = useState<FinishingOption>("primer");
  const [quantity, setQuantity] = useState(1);
  const [customNotes, setCustomNotes] = useState("");
  const [addedToast, setAddedToast] = useState(false);

  const unitPrice = useMemo(
    () =>
      calculateCatalogUnitPrice({
        basePrice: model.basePrice,
        sizeOption,
        materialOption,
        finishingOption,
      }),
    [model.basePrice, sizeOption, materialOption, finishingOption]
  );

  const totalPrice = unitPrice * quantity;
  const weightGrams = useMemo(
    () => estimateItemWeight(model.weightGrams, sizeOption),
    [model.weightGrams, sizeOption]
  );

  function handleAddToCart(redirectToCheckout: boolean) {
    addItem({
      localId: `cat-${model.id}-${Date.now()}`,
      itemType: "catalog_model",
      modelId: model.id,
      modelSlug: model.slug,
      title: model.title,
      accentColor: model.accentColor,
      motif: model.motif,
      thumbnailUrl: model.thumbnailUrl,
      quantity,
      unitPrice,
      basePrice: model.basePrice,
      weightGrams,
      sizeOption,
      materialOption,
      finishingOption,
      photoKeys: [],
      photoPreviews: [],
      customNotes: customNotes.trim() || undefined,
    });

    if (redirectToCheckout) {
      router.push("/checkout");
    } else {
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 2600);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/gallery"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Galeri Model
      </Link>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square overflow-hidden rounded-[32px] border border-line bg-surface pedestal-shadow">
            <ModelArtwork
              motif={model.motif}
              accentColor={model.accentColor}
              thumbnailUrl={model.thumbnailUrl}
              alt={model.title}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {model.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Configurator */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink">
                {model.category}
              </span>
              <Link
                href={
                  model.creatorName === "artandcraft Studio"
                    ? "/creators/artandcraft-studio"
                    : "/creators"
                }
                className="inline-block rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted hover:text-accent hover:border-accent/40 transition-colors"
              >
                Oleh {model.creatorName || "artandcraft Studio"} →
              </Link>
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
              {model.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {model.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-accent" />
                Estimasi pengerjaan ±{model.estimatedDays} hari kerja
              </span>
              <span>Estimasi berat ±{weightGrams} gram</span>
            </div>
          </div>

          {/* Size */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-ink">1. Pilih Ukuran / Tinggi</p>
            <div className="grid grid-cols-3 gap-2.5">
              {SIZE_OPTIONS.map((opt) => {
                const active = sizeOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSizeOption(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      active
                        ? "border-accent bg-accent/10 ring-1 ring-accent"
                        : "border-line bg-surface hover:border-ink/30"
                    }`}
                  >
                    <p className="text-sm font-bold text-ink">{opt.id}</p>
                    <p className="mt-0.5 text-[11px] text-muted leading-snug">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
            <ScaleComparison
              selectedSize={sizeOption}
              accentColor={model.accentColor}
            />
          </div>

          {/* Material */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-ink">2. Pilih Material Cetak</p>
            <div className="space-y-2">
              {MATERIAL_OPTIONS.map((opt) => {
                const active = materialOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMaterialOption(opt.id)}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                      active
                        ? "border-accent bg-accent/10 ring-1 ring-accent"
                        : "border-line bg-surface hover:border-ink/30"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-ink">{opt.label}</p>
                      <p className="mt-0.5 text-xs text-muted">{opt.description}</p>
                    </div>
                    {active && (
                      <Check className="h-4 w-4 shrink-0 text-accent mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Finishing */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-ink">3. Pilih Finishing</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {FINISHING_OPTIONS.map((opt) => {
                const active = finishingOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFinishingOption(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      active
                        ? "border-accent bg-accent/10 ring-1 ring-accent"
                        : "border-line bg-surface hover:border-ink/30"
                    }`}
                  >
                    <p className="text-sm font-bold text-ink">{opt.label}</p>
                    <p className="mt-1 text-xs font-semibold text-accent">
                      {opt.flatFee === 0 ? "Termasuk" : `+${formatRupiah(opt.flatFee)}`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label htmlFor="model-notes" className="text-sm font-bold text-ink">
              Catatan Warna / Request (Opsional)
            </label>
            <textarea
              id="model-notes"
              rows={2}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="Contoh: Warna dasar putih tulang, aksen emas pada pedestal..."
              className="w-full rounded-2xl border border-line bg-surface p-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          {/* Price Summary & CTA */}
          <div className="rounded-3xl border border-line bg-surface p-5 space-y-4 pedestal-shadow">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted">Total Estimasi Harga</p>
                <p className="font-display text-3xl font-semibold text-ink">
                  {formatRupiah(totalPrice)}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-sand text-ink"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-sand text-ink"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 bg-canvas px-5 py-3 text-sm font-semibold text-ink hover:bg-sand transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                {addedToast ? "Ditambahkan!" : "Tambah ke Keranjang"}
              </button>
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                Pesan Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
