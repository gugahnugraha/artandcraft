"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import {
  FINISHING_LABELS,
  formatRupiah,
  MATERIAL_LABELS,
  STYLE_LABELS,
} from "@/lib/format";
import { calculateShippingFee, SHIPPING_METHODS } from "@/lib/pricing";
import type { PaymentMethod, ShippingMethod } from "@/lib/types";
import { ModelArtwork } from "@/components/ModelArtwork";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, isReady, updateQuantity, removeItem, clearCart } =
    useCart();

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("DKI Jakarta");
  const [postalCode, setPostalCode] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("regular");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qris");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalWeightGrams = useMemo(
    () => items.reduce((sum, i) => sum + i.weightGrams * i.quantity, 0),
    [items]
  );

  const shippingInfo = useMemo(
    () =>
      calculateShippingFee({
        shippingMethod,
        totalWeightGrams,
        province,
      }),
    [shippingMethod, totalWeightGrams, province]
  );

  const grandTotal = subtotal + shippingInfo.fee;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            itemType: i.itemType,
            modelId: i.modelId,
            title: i.title,
            quantity: i.quantity,
            sizeOption: i.sizeOption,
            materialOption: i.materialOption,
            finishingOption: i.finishingOption,
            figurineStyle: i.figurineStyle,
            photoKeys: i.photoKeys,
            customNotes: i.customNotes,
          })),
          shippingAddress: {
            recipientName,
            phone,
            email,
            streetAddress,
            district,
            city,
            province,
            postalCode,
          },
          shippingMethod,
          paymentMethod,
          customerNotes: customerNotes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat pesanan.");
      }

      clearCart();
      router.push(`/orders/${data.order.orderCode}?created=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isReady) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-muted">
        Memuat keranjang...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-sand text-ink">
          <ShoppingBag className="h-8 w-8 text-accent" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-ink">
          Keranjang Anda masih kosong
        </h1>
        <p className="mt-2 text-sm text-muted">
          Unggah foto personal untuk membuat figurine custom atau pilih model 3D dari
          galeri studio kami.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/custom"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-dark"
          >
            Upload Foto Jadi Figurine
          </Link>
          <Link
            href="/gallery"
            className="rounded-full border border-ink/20 bg-surface px-6 py-3 text-sm font-semibold text-ink hover:bg-sand"
          >
            Jelajahi Galeri Model
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Selesaikan Pesanan
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-ink">
          Keranjang &amp; Checkout
        </h1>
      </div>

      <form onSubmit={handleCheckout} className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          {/* Cart Items */}
          <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 pedestal-shadow">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Daftar Pesanan ({items.length} item)
            </h2>

            <div className="divide-y divide-line">
              {items.map((item) => (
                <div key={item.localId} className="flex gap-4 py-4 first:pt-1 last:pb-1">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-line bg-sand">
                    {item.itemType === "custom_photo" && item.photoPreviews[0] ? (
                      <img
                        src={item.photoPreviews[0]}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ModelArtwork
                        motif={item.motif}
                        accentColor={item.accentColor}
                        thumbnailUrl={item.thumbnailUrl}
                        alt={item.title}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                          {item.itemType === "custom_photo"
                            ? "Custom dari Foto"
                            : "Model Galeri"}
                        </span>
                        <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.localId)}
                        className="text-muted hover:text-rose-600 transition-colors"
                        aria-label="Hapus item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-1 text-xs text-muted">
                      {item.figurineStyle ? `${STYLE_LABELS[item.figurineStyle]} • ` : ""}
                      {item.sizeOption} • {MATERIAL_LABELS[item.materialOption]} •{" "}
                      {FINISHING_LABELS[item.finishingOption]}
                    </p>
                    {item.photoKeys.length > 0 && (
                      <p className="mt-0.5 text-xs text-sage font-medium">
                        {item.photoKeys.length} foto referensi terlampir
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.localId, item.quantity - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-sand"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.localId, item.quantity + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-sand"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-ink">
                        {formatRupiah(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Shipping Address */}
          <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 pedestal-shadow">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Alamat Pengiriman
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">Nama Penerima *</label>
                <input
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">
                  No. WhatsApp / HP *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-ink">
                  Email (untuk notifikasi &amp; lacak pesanan) *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-ink">Alamat Lengkap *</label>
                <textarea
                  required
                  rows={2}
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">Kecamatan *</label>
                <input
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Kecamatan"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">Kota / Kabupaten *</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jakarta Selatan"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">Provinsi *</label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                >
                  {[
                    "DKI Jakarta",
                    "Jawa Barat",
                    "Banten",
                    "Jawa Tengah",
                    "DI Yogyakarta",
                    "Jawa Timur",
                    "Bali",
                    "Sumatera Utara",
                    "Sumatera Selatan",
                    "Kalimantan Timur",
                    "Sulawesi Selatan",
                    "Papua",
                  ].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">Kode Pos *</label>
                <input
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="12345"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Shipping & Payment */}
          <section className="rounded-3xl border border-line bg-surface p-6 space-y-6 pedestal-shadow">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-accent" />
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Metode Pengiriman
                </h2>
              </div>
              <div className="space-y-2">
                {SHIPPING_METHODS.map((m) => {
                  const est = calculateShippingFee({
                    shippingMethod: m.id,
                    totalWeightGrams,
                    province,
                  });
                  const active = shippingMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setShippingMethod(m.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? "border-accent bg-accent/10 ring-1 ring-accent"
                          : "border-line bg-canvas hover:border-ink/30"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-ink">{m.label}</p>
                        <p className="text-xs text-muted">
                          {m.courier} • Estimasi {m.eta}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-ink shrink-0">
                        {formatRupiah(est.fee)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 border-t border-line pt-5">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-accent" />
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Metode Pembayaran
                </h2>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("qris")}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    paymentMethod === "qris"
                      ? "border-accent bg-accent/10 ring-1 ring-accent"
                      : "border-line bg-canvas hover:border-ink/30"
                  }`}
                >
                  <p className="text-sm font-bold text-ink">QRIS / E-Wallet</p>
                  <p className="text-xs text-muted">
                    Scan &amp; unggah bukti bayar di halaman pesanan.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank_transfer")}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    paymentMethod === "bank_transfer"
                      ? "border-accent bg-accent/10 ring-1 ring-accent"
                      : "border-line bg-canvas hover:border-ink/30"
                  }`}
                >
                  <p className="text-sm font-bold text-ink">Transfer Bank (BCA)</p>
                  <p className="text-xs text-muted">
                    Nomor rekening tampil setelah pesanan dibuat.
                  </p>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">
                Catatan Pesanan Tambahan (Opsional)
              </label>
              <textarea
                rows={2}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Catatan untuk kurir atau studio cetak..."
                className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
              />
            </div>
          </section>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-line bg-surface p-6 space-y-5 pedestal-shadow">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Ringkasan Pembayaran
            </h2>
            <div className="space-y-2.5 border-y border-line py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal cetak</span>
                <span className="font-semibold text-ink">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">
                  Ongkir ({Math.max(1, Math.ceil((totalWeightGrams + 250) / 1000))} kg incl. box)
                </span>
                <span className="font-semibold text-ink">
                  {formatRupiah(shippingInfo.fee)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-ink">Total Tagihan</span>
              <span className="font-display text-3xl font-semibold text-accent">
                {formatRupiah(grandTotal)}
              </span>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white hover:bg-accent-dark transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Membuat Pesanan...
                </>
              ) : (
                <>
                  Buat Pesanan &amp; Lanjut Bayar
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-muted">
              Total tagihan divalidasi ulang otomatis di server artandcraft.id.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
