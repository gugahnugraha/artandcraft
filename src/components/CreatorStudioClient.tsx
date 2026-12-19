"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  ClipboardList,
  ExternalLink,
  Loader2,
  Plus,
  Store,
  Trash2,
  Upload,
} from "lucide-react";
import { formatDateId, formatRupiah, ORDER_STATUS_META } from "@/lib/format";
import { CATALOG_CATEGORIES } from "@/lib/pricing";
import type {
  CatalogModelDTO,
  MaterialOption,
  ModelMotif,
  OrderDTO,
  PublicUserDTO,
} from "@/lib/types";
import { ModelArtwork } from "./ModelArtwork";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

export function CreatorStudioClient({
  user,
  initialModels,
  initialOrders,
}: {
  user: PublicUserDTO;
  initialModels: CatalogModelDTO[];
  initialOrders: OrderDTO[];
}) {
  const [tab, setTab] = useState<"catalog" | "orders">("catalog");
  const [models, setModels] = useState<CatalogModelDTO[]>(initialModels);

  // New item form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Karakter");
  const [basePrice, setBasePrice] = useState("150000");
  const [heightCm, setHeightCm] = useState("12");
  const [days, setDays] = useState("4");
  const [weight, setWeight] = useState("220");
  const [material, setMaterial] = useState<MaterialOption>("resin_hd");
  const [motif, setMotif] = useState<ModelMotif>("figurine");
  const [accentColor, setAccentColor] = useState("#E14832");
  const [desc, setDesc] = useState("");
  const [thumbKey, setThumbKey] = useState<string | null>(null);
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isDigital = user.creatorType === "digital_creator";

  async function handleThumbUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "model_thumbnail");
      const res = await fetch("/api/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah gambar.");
      setThumbKey(data.objectKey);
      setThumbPreview(data.url);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/creator/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: desc,
          category,
          basePrice: Number(basePrice),
          defaultHeightCm: Number(heightCm),
          estimatedDays: Number(days),
          weightGrams: Number(weight),
          printMaterial: material,
          motif,
          accentColor,
          thumbnailKey: thumbKey,
          tags: [category.toLowerCase(), isDigital ? "3d design" : "diy craft"],
          isFeatured: false,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambahkan karya.");
      setModels((prev) => [data.model, ...prev]);
      setTitle("");
      setDesc("");
      setThumbKey(null);
      setThumbPreview(null);
      setFeedback(`Karya "${data.model.title}" berhasil diterbitkan ke katalog!`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal menyimpan karya.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(model: CatalogModelDTO) {
    const res = await fetch(`/api/creator/models/${model.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !model.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setModels((prev) =>
        prev.map((m) => (m.id === model.id ? data.model : m))
      );
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/creator/models/${id}`, { method: "DELETE" });
    if (res.ok) {
      setModels((prev) => prev.filter((m) => m.id !== id));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Akun Saya
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
              Etalase {user.name}
            </h1>
            <Badge variant="sage">
              <Store className="h-3.5 w-3.5" />
              {isDigital ? "Kreator Digital (3D & Desain)" : "Perajin DIY"}
            </Badge>
          </div>
          <p className="text-sm text-muted">
            {isDigital
              ? "Terbitkan desain 3D Anda ke katalog. Studio artandcraft yang akan mencetak dan mengirimkan pesanan ke pembeli."
              : "Terbitkan karya DIY buatan tangan Anda ke katalog dan pantau pesanan yang masuk untuk etalase Anda."}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-full border border-line bg-sand p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab("catalog")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
            tab === "catalog" ? "bg-surface text-ink shadow-sm" : "text-muted"
          }`}
        >
          <Box className="h-4 w-4" />
          Karya Saya ({models.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
            tab === "orders" ? "bg-surface text-ink shadow-sm" : "text-muted"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Pesanan Karya ({initialOrders.length})
        </button>
      </div>

      {tab === "catalog" ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreate}
            className="lg:col-span-5 rounded-[28px] border border-line bg-surface p-6 space-y-4 h-fit pedestal-shadow"
          >
            <h2 className="font-display text-xl font-bold text-ink flex items-center gap-2">
              <Plus className="h-5 w-5 text-accent" />
              Tambah Karya Baru
            </h2>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">Nama Karya *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Vas Kayu Jati Minimalis"
                className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm text-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink"
                >
                  {CATALOG_CATEGORIES.filter((c) => c !== "Semua").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Harga Dasar (Rp)</label>
                <input
                  required
                  type="number"
                  min={10000}
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted">Tinggi (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-2.5 py-2 text-sm text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted">Est. Hari</label>
                <input
                  type="number"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-2.5 py-2 text-sm text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted">Berat (g)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-2.5 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Material Utama</label>
                <select
                  value={material}
                  onChange={(e) => setMaterial(e.target.value as MaterialOption)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink"
                >
                  <option value="pla_plus">PLA+</option>
                  <option value="resin_hd">Resin HD 8K</option>
                  <option value="resin_tough">Resin Tough</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Ilustrasi Fallback</label>
                <select
                  value={motif}
                  onChange={(e) => setMotif(e.target.value as ModelMotif)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink"
                >
                  <option value="figurine">Figurine</option>
                  <option value="chibi">Chibi</option>
                  <option value="dragon">Dragon</option>
                  <option value="mecha">Mecha</option>
                  <option value="bust">Bust</option>
                  <option value="vase">Vase</option>
                  <option value="lamp">Lamp</option>
                  <option value="keychain">Keychain</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">Deskripsi Karya *</label>
              <textarea
                required
                rows={3}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Ceritakan keunikan, bahan, dan detail karya Anda..."
                className="w-full rounded-xl border border-line bg-canvas p-3 text-sm text-ink"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-sand">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-accent" />
                )}
                {thumbPreview ? "Ganti Foto" : "Upload Foto Karya"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => void handleThumbUpload(e.target.files?.[0] ?? null)}
                />
              </label>
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-line"
                title="Warna aksen"
              />
            </div>

            {thumbPreview && (
              <div className="h-24 w-24 overflow-hidden rounded-2xl border border-line">
                <img
                  src={thumbPreview}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {feedback && (
              <p className="text-xs font-semibold text-sage">{feedback}</p>
            )}

            <Button type="submit" disabled={saving} className="w-full">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Terbitkan ke Katalog
            </Button>
          </form>

          {/* Creator Models Grid */}
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2 h-fit">
            {models.length === 0 ? (
              <div className="sm:col-span-2 rounded-[28px] border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
                Etalase Anda belum memiliki karya. Tambahkan karya pertama Anda di
                formulir sebelah kiri.
              </div>
            ) : (
              models.map((m) => (
                <div
                  key={m.id}
                  className="overflow-hidden rounded-[26px] border border-line bg-surface flex flex-col"
                >
                  <div className="aspect-[4/3] border-b border-line relative">
                    <ModelArtwork
                      motif={m.motif}
                      accentColor={m.accentColor}
                      thumbnailUrl={m.thumbnailUrl}
                      alt={m.title}
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        m.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {m.isActive ? "Aktif" : "Disembunyikan"}
                    </span>
                  </div>
                  <div className="p-4 flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                          {m.category}
                        </p>
                        <h3 className="text-sm font-bold text-ink">{m.title}</h3>
                      </div>
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/gallery/${m.slug}`}
                          className="rounded-full p-1.5 text-muted hover:bg-sand hover:text-ink"
                          title="Lihat di katalog"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDelete(m.id)}
                          className="rounded-full p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600"
                          title="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2 border-t border-line/70">
                      <span className="text-sm font-bold text-ink">
                        {formatRupiah(m.basePrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(m)}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        {m.isActive ? "Sembunyikan" : "Tampilkan"}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {initialOrders.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
              Belum ada pesanan masuk untuk karya di etalase Anda.
            </div>
          ) : (
            initialOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-line bg-surface p-5 space-y-2 pedestal-shadow"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">
                        {order.orderCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.colorClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <span className="text-xs text-muted">
                      {formatDateId(order.createdAt)}
                    </span>
                  </div>
                  <div className="text-sm text-ink space-y-1">
                    {order.items.map((it) => (
                      <div key={it.id} className="flex justify-between">
                        <span>
                          {it.title} × {it.quantity} ({it.sizeOption})
                        </span>
                        <span className="font-semibold">
                          {formatRupiah(it.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
