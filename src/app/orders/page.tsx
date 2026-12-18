"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, PackageSearch, Search } from "lucide-react";
import { formatDateId, formatRupiah, ORDER_STATUS_META } from "@/lib/format";
import type { OrderDTO } from "@/lib/types";

export default function OrdersLookupPage() {
  const router = useRouter();
  const [orderCode, setOrderCode] = useState("");
  const [email, setEmail] = useState("");
  const [results, setResults] = useState<OrderDTO[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleCodeSearch(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = orderCode.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/orders/${cleaned}`);
  }

  async function handleEmailSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders?email=${encodeURIComponent(email.trim().toLowerCase())}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mencari pesanan.");
      }
      setResults(data.orders ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-10">
      <div className="text-center max-w-xl mx-auto">
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-accent">
          <PackageSearch className="h-6 w-6" />
        </span>
        <h1 className="font-display text-4xl font-semibold text-ink">
          Lacak Status Cetak &amp; Pengiriman
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Masukkan kode pesanan Anda untuk melihat progres dari verifikasi bayar,
          modeling 3D, pencetakan, hingga nomor resi pengiriman.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <form
          onSubmit={handleCodeSearch}
          className="rounded-3xl border border-line bg-surface p-6 space-y-4 pedestal-shadow"
        >
          <h2 className="font-display text-xl font-semibold text-ink">
            Cari pakai Kode Pesanan
          </h2>
          <input
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="Contoh: AC-DEMO-2026"
            className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm uppercase tracking-wide text-ink focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark transition-colors"
          >
            <Search className="h-4 w-4" />
            Lihat Status Pesanan
          </button>
          <p className="text-xs text-muted">
            Coba contoh demo:{" "}
            <Link
              href="/orders/AC-DEMO-2026"
              className="font-semibold text-accent underline"
            >
              AC-DEMO-2026
            </Link>
          </p>
        </form>

        <form
          onSubmit={handleEmailSearch}
          className="rounded-3xl border border-line bg-surface p-6 space-y-4 pedestal-shadow"
        >
          <h2 className="font-display text-xl font-semibold text-ink">
            Cari pakai Email Pembelian
          </h2>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {loading ? "Mencari..." : "Temukan Pesanan Saya"}
          </button>
          {error && <p className="text-xs text-rose-600">{error}</p>}
        </form>
      </div>

      {results !== null && (
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Hasil Pencarian ({results.length})
          </h2>
          {results.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
              Belum ada pesanan dengan email tersebut.
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <Link
                    key={order.id}
                    href={`/orders/${order.orderCode}`}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-ink/30 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-ink">
                          {order.orderCode}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.colorClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {formatDateId(order.createdAt)} • {order.items.length} item
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-ink">
                        {formatRupiah(order.totalAmount)}
                      </span>
                      <ArrowRight className="h-4 w-4 text-accent" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
