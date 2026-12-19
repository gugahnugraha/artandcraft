"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  LogOut,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  User as UserIcon,
} from "lucide-react";
import { formatDateId, formatRupiah, ORDER_STATUS_META } from "@/lib/format";
import type { OrderDTO, PublicUserDTO } from "@/lib/types";
import { Badge } from "./ui/Badge";
import { Button, ButtonLink } from "./ui/Button";

function getRoleLabel(user: PublicUserDTO): {
  label: string;
  variant: "neutral" | "accent" | "sage" | "dark";
} {
  if (user.role === "admin") {
    return { label: "Admin Studio", variant: "dark" };
  }
  if (user.role === "creator") {
    return {
      label:
        user.creatorType === "digital_creator"
          ? "Kreator Digital (3D & Desain)"
          : "Perajin (Kriya & DIY)",
      variant: "sage",
    };
  }
  return { label: "Pelanggan", variant: "accent" };
}

export function AccountClient({
  initialUser,
  orders,
}: {
  initialUser: PublicUserDTO;
  orders: OrderDTO[];
}) {
  const router = useRouter();
  const [user, setUser] = useState<PublicUserDTO>(initialUser);
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const roleMeta = getRoleLabel(user);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: phone.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memperbarui profil.");
      }
      setUser(data.user);
      setMessage("Profil berhasil diperbarui.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-3xl bg-ink text-surface font-display text-xl font-bold">
            {user.name.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-ink">
                {user.name}
              </h1>
              <Badge variant={roleMeta.variant}>{roleMeta.label}</Badge>
            </div>
            <p className="text-sm text-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user.role === "admin" && (
            <ButtonLink href="/admin" variant="secondary" size="sm">
              <ShieldCheck className="h-4 w-4" />
              Buka Admin Studio
            </ButtonLink>
          )}
          <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Profile Form & Role Card */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-[28px] border border-line bg-surface p-6 space-y-4 pedestal-shadow"
          >
            <div className="flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-accent" />
              <h2 className="font-display text-xl font-bold text-ink">
                Profil Akun
              </h2>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Nama Lengkap</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Email</label>
              <input
                disabled
                value={user.email}
                className="w-full rounded-xl border border-line bg-sand/60 px-3.5 py-2.5 text-sm text-muted"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">
                No. WhatsApp / HP
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            {message && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage">
                <CheckCircle2 className="h-4 w-4" />
                {message}
              </p>
            )}
            {error && <p className="text-xs text-rose-600">{error}</p>}

            <Button type="submit" disabled={saving} className="w-full">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan Profil
            </Button>
          </form>

          {/* Role Status Card */}
          {user.role === "customer" && (
            <div className="rounded-[28px] border border-line bg-sand/70 p-6 space-y-3">
              <div className="flex items-center gap-2 text-ink">
                <Store className="h-5 w-5 text-accent" />
                <h3 className="font-display text-lg font-bold">
                  Punya Karya DIY atau Desain 3D?
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-muted">
                Anda dapat mengajukan upgrade akun menjadi{" "}
                <strong className="text-ink">Kreator Digital</strong> (desainer file
                3D/ilustrasi) atau <strong className="text-ink">Perajin DIY</strong>{" "}
                (pembuat produk fisik kerajinan tangan) untuk berjualan di
                artandcraft.id.
              </p>
              <ButtonLink href="/creators#gabung" variant="outline" size="sm">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Ajukan Akun Kreator / Perajin
              </ButtonLink>
            </div>
          )}

          {user.role === "creator" && (
            <div className="rounded-[28px] border border-sage/30 bg-sage/10 p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Store className="h-5 w-5 text-sage" />
                <h3 className="font-display text-lg font-bold text-ink">
                  Akun {roleMeta.label} Aktif
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-muted">
                Akun Anda sudah terverifikasi sebagai mitra kreator/perajin
                artandcraft.id. Kelola katalog karya dan pantau pesanan langsung di
                portal etalase Anda.
              </p>
              <ButtonLink href="/creator" variant="sage" size="sm">
                <Store className="h-3.5 w-3.5" />
                Buka Etalase Kreator
              </ButtonLink>
            </div>
          )}
        </div>

        {/* Right: Order History */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
              <Package className="h-5 w-5 text-accent" />
              Riwayat Pesanan Saya ({orders.length})
            </h2>
            <Link
              href="/orders"
              className="text-xs font-semibold text-accent hover:underline"
            >
              Cari dengan Kode Pesanan →
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-line bg-surface p-10 text-center space-y-3">
              <p className="font-display text-xl font-bold text-ink">
                Belum ada pesanan tercatat di akun ini
              </p>
              <p className="text-sm text-muted">
                Mulai pesan karya dari katalog atau buat figurine custom dari foto
                Anda.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <ButtonLink href="/gallery" variant="secondary" size="sm">
                  Lihat Katalog
                </ButtonLink>
                <ButtonLink href="/custom" variant="primary" size="sm">
                  Buat Custom
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <Link
                    key={order.id}
                    href={`/orders/${order.orderCode}`}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 transition-all hover:border-ink/30 sm:flex-row sm:items-center sm:justify-between pedestal-shadow"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-ink">
                          {order.orderCode}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.colorClass}`}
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
      </div>
    </div>
  );
}
