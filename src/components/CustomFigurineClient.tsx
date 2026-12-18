"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  ImagePlus,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatRupiah } from "@/lib/format";
import {
  calculateCustomFigurineUnitPrice,
  estimateItemWeight,
  FIGURINE_STYLES,
  FINISHING_OPTIONS,
  MATERIAL_OPTIONS,
  SIZE_OPTIONS,
} from "@/lib/pricing";
import type {
  FigurineStyle,
  FinishingOption,
  MaterialOption,
  SizeOption,
} from "@/lib/types";
import { ScaleComparison } from "./ScaleComparison";

interface UploadedPhoto {
  objectKey: string;
  previewUrl: string;
  name: string;
}

export function CustomFigurineClient() {
  const router = useRouter();
  const { addItem } = useCart();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [title, setTitle] = useState("Custom Figurine Personal");
  const [figurineStyle, setFigurineStyle] = useState<FigurineStyle>("chibi");
  const [sizeOption, setSizeOption] = useState<SizeOption>("15cm");
  const [materialOption, setMaterialOption] = useState<MaterialOption>("resin_hd");
  const [finishingOption, setFinishingOption] = useState<FinishingOption>("painted");
  const [customNotes, setCustomNotes] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedStyle =
    FIGURINE_STYLES.find((s) => s.id === figurineStyle) ?? FIGURINE_STYLES[0];

  const unitPrice = useMemo(
    () =>
      calculateCustomFigurineUnitPrice({
        figurineStyle,
        sizeOption,
        materialOption,
        finishingOption,
      }),
    [figurineStyle, sizeOption, materialOption, finishingOption]
  );

  const weightGrams = useMemo(
    () => estimateItemWeight(selectedStyle.baseWeightGrams, sizeOption),
    [selectedStyle.baseWeightGrams, sizeOption]
  );

  async function uploadSingleFile(file: File): Promise<UploadedPhoto> {
    // Ask backend for presigned URL (direct PUT to Cloudflare R2 / S3 when configured, or local fallback)
    const presignRes = await fetch("/api/uploads/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        kind: "custom_photo",
      }),
    });

    if (presignRes.ok) {
      const presign = (await presignRes.json()) as {
        objectKey: string;
        uploadUrl: string;
        publicUrl: string;
        driver: "s3" | "local";
      };

      if (presign.driver === "s3") {
        const putRes = await fetch(presign.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!putRes.ok) {
          throw new Error("Gagal mengunggah foto. Silakan coba lagi.");
        }
        return {
          objectKey: presign.objectKey,
          previewUrl: presign.publicUrl,
          name: file.name,
        };
      }
    }

    // Fallback multipart upload via API route (local dev or if presign unavailable)
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", "custom_photo");

    const uploadRes = await fetch("/api/uploads", {
      method: "POST",
      body: formData,
    });
    const data = await uploadRes.json();
    if (!uploadRes.ok) {
      throw new Error(data.error || "Gagal mengunggah foto.");
    }

    return {
      objectKey: data.objectKey,
      previewUrl: data.url,
      name: file.name,
    };
  }

  async function handleFileSelect(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setFormError(null);

    const remaining = 4 - photos.length;
    if (remaining <= 0) {
      setUploadError("Maksimal 4 foto per figurine.");
      return;
    }

    const toUpload = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      const uploaded: UploadedPhoto[] = [];
      for (const file of toUpload) {
        if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error("Gunakan foto berformat JPG, PNG, atau WebP.");
        }
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`File "${file.name}" melebihi batas 10 MB.`);
        }
        const result = await uploadSingleFile(file);
        uploaded.push(result);
      }
      setPhotos((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleRemovePhoto(objectKey: string) {
    setPhotos((prev) => prev.filter((p) => p.objectKey !== objectKey));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (photos.length === 0) {
      setFormError("Silakan unggah minimal 1 foto personal terlebih dahulu.");
      return;
    }

    addItem({
      localId: `cus-${Date.now()}`,
      itemType: "custom_photo",
      title: title.trim() || `Custom Figurine (${selectedStyle.label})`,
      accentColor: "#C2593A",
      quantity,
      unitPrice,
      weightGrams,
      sizeOption,
      materialOption,
      finishingOption,
      figurineStyle,
      photoKeys: photos.map((p) => p.objectKey),
      photoPreviews: photos.map((p) => p.previewUrl),
      customNotes: customNotes.trim() || undefined,
    });

    router.push("/checkout");
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-12">
      {/* Left: Photo Upload & Style */}
      <div className="lg:col-span-7 space-y-8">
        {/* Upload box */}
        <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 pedestal-shadow">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                1. Upload Foto Referensi
              </h2>
              <p className="mt-1 text-sm text-muted">
                Unggah 1–4 foto jelas (tampak depan wajib; samping/full body sangat
                membantu akurasi pahatan 3D).
              </p>
            </div>
            <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink shrink-0">
              {photos.length}/4 Foto
            </span>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleFileSelect(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-canvas px-6 py-10 text-center transition-colors hover:border-accent hover:bg-accent/5"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => void handleFileSelect(e.target.files)}
            />
            {uploading ? (
              <>
                <Loader2 className="h-9 w-9 animate-spin text-accent" />
                <p className="mt-3 text-sm font-semibold text-ink">
                  Mengunggah foto referensi...
                </p>
              </>
            ) : (
              <>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <ImagePlus className="h-6 w-6" />
                </span>
                <p className="mt-3 text-sm font-bold text-ink">
                  Klik atau seret foto ke sini
                </p>
                <p className="mt-1 text-xs text-muted">
                  Format JPG, PNG, atau WebP • Maksimal 10 MB per foto
                </p>
              </>
            )}
          </div>

          {uploadError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 border border-rose-200">
              {uploadError}
            </p>
          )}

          {photos.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((photo, idx) => (
                <div
                  key={photo.objectKey}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-sand"
                >
                  <img
                    src={photo.previewUrl}
                    alt={`Foto referensi ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-ink/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {idx === 0 ? "Utama" : `#${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemovePhoto(photo.objectKey);
                    }}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-rose-600 shadow hover:bg-rose-600 hover:text-white transition-colors"
                    aria-label="Hapus foto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-2xl bg-sand/60 p-3.5 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-sage mt-0.5" />
            <p>
              Foto personal Anda disimpan secara aman dan privat khusus untuk
              keperluan pembuatan desain 3D dan tidak akan dipublikasikan tanpa
              izin.
            </p>
          </div>
        </section>

        {/* Style & Specs */}
        <section className="rounded-3xl border border-line bg-surface p-6 space-y-6 pedestal-shadow">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              2. Gaya &amp; Spesifikasi Figurine
            </h2>
          </div>

          <div className="space-y-2">
            <label htmlFor="custom-title" className="text-sm font-bold text-ink">
              Judul / Nama Pesanan
            </label>
            <input
              id="custom-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Figurine Wisuda Budi, Kado Ulang Tahun Ibu..."
              className="w-full rounded-2xl border border-line bg-canvas px-4 py-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-bold text-ink">Pilih Gaya Pahatan 3D</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {FIGURINE_STYLES.map((style) => {
                const active = figurineStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setFigurineStyle(style.id)}
                    className={`flex flex-col rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-accent bg-accent/10 ring-1 ring-accent"
                        : "border-line bg-canvas hover:border-ink/30"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-bold text-ink">{style.label}</span>
                      {active && <Check className="h-4 w-4 text-accent" />}
                    </div>
                    <p className="mt-1 text-xs text-muted leading-relaxed">
                      {style.description}
                    </p>
                    <p className="mt-2.5 text-xs font-semibold text-accent">
                      Mulai {formatRupiah(style.basePrice)} • ±{style.estimatedDays} hari
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-bold text-ink">Ukuran Tinggi</p>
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
                        : "border-line bg-canvas hover:border-ink/30"
                    }`}
                  >
                    <p className="text-sm font-bold text-ink">{opt.id}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{opt.description}</p>
                  </button>
                );
              })}
            </div>
            <ScaleComparison selectedSize={sizeOption} />
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-bold text-ink">Material</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {MATERIAL_OPTIONS.map((opt) => {
                const active = materialOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMaterialOption(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      active
                        ? "border-accent bg-accent/10 ring-1 ring-accent"
                        : "border-line bg-canvas hover:border-ink/30"
                    }`}
                  >
                    <p className="text-sm font-bold text-ink">{opt.shortLabel}</p>
                    <p className="mt-1 text-[11px] text-muted leading-snug">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-bold text-ink">Finishing Akhir</p>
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
                        : "border-line bg-canvas hover:border-ink/30"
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

          <div className="space-y-2">
            <label htmlFor="custom-notes" className="text-sm font-bold text-ink">
              Catatan Pose / Pakaian / Tulisan di Alas
            </label>
            <textarea
              id="custom-notes"
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder='Contoh: Pakai jaket jeans biru, pegang buket bunga, ukir nama "Dina 2026" pada pedestal bulat.'
              className="w-full rounded-2xl border border-line bg-canvas p-3.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>
        </section>
      </div>

      {/* Right: Sticky Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-3xl border border-line bg-surface p-6 space-y-5 pedestal-shadow">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-white">
              <Camera className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">
                Ringkasan Custom Figurine
              </h3>
              <p className="text-xs text-muted">Sudah termasuk biaya modeling 3D</p>
            </div>
          </div>

          <div className="space-y-2.5 border-y border-line py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Foto terunggah</span>
              <span className="font-semibold text-ink">{photos.length} foto</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Gaya</span>
              <span className="font-semibold text-ink">{selectedStyle.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Ukuran</span>
              <span className="font-semibold text-ink">{sizeOption}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Material</span>
              <span className="font-semibold text-ink">
                {MATERIAL_OPTIONS.find((m) => m.id === materialOption)?.label}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Finishing</span>
              <span className="font-semibold text-ink">
                {FINISHING_OPTIONS.find((f) => f.id === finishingOption)?.label}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Estimasi selesai</span>
              <span className="font-semibold text-ink">
                ±{selectedStyle.estimatedDays} hari kerja
              </span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-muted">Jumlah cetak</span>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="rounded-xl border border-line bg-canvas px-3 py-1.5 text-sm font-semibold text-ink"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} pcs
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-muted">Estimasi Total</span>
            <span className="font-display text-3xl font-semibold text-ink">
              {formatRupiah(unitPrice * quantity)}
            </span>
          </div>

          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white hover:bg-accent-dark transition-colors disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            Lanjut ke Checkout
          </button>

          <p className="text-center text-xs text-muted">
            Harga final &amp; ongkir dikonfirmasi otomatis saat checkout sebelum pembayaran.
          </p>
        </div>
      </div>
    </form>
  );
}
