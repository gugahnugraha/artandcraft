"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, Loader2 } from "lucide-react";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("next") || "/admin";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, phone, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Autentikasi gagal.");
      }

      if (data.user?.role === "admin") {
        router.push("/admin");
      } else if (data.user?.role === "creator") {
        router.push(redirectTo === "/admin" ? "/creator" : redirectTo);
      } else {
        router.push(redirectTo === "/admin" ? "/account" : redirectTo);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-line bg-surface p-8 pedestal-shadow">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-surface">
            <Box className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold text-ink">
            {mode === "login" ? "Masuk ke artandcraft" : "Buat Akun Baru"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {mode === "login"
              ? "Kelola pesanan pelanggan atau pantau riwayat cetak Anda."
              : "Daftar untuk melacak semua pesanan 3D di satu tempat."}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-full bg-sand p-1 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-full py-2 transition-colors ${
              mode === "login" ? "bg-surface text-ink shadow-sm" : "text-muted"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded-full py-2 transition-colors ${
              mode === "register" ? "bg-surface text-ink shadow-sm" : "text-muted"
            }`}
          >
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Nama Lengkap</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">No. WhatsApp</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
                />
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-ink">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@artandcraft.id"
              className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-ink">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Masuk" : "Daftar Akun"}
          </button>
        </form>

        {mode === "login" && (
          <div className="mt-6 rounded-2xl bg-canvas p-3.5 text-xs text-muted border border-line">
            <p className="font-semibold text-ink">Akun Admin Dev Default:</p>
            <p className="mt-1 font-mono">admin@artandcraft.id / artandcraft123</p>
            <p className="mt-1 text-[11px]">
              Wajib ubah melalui environment variable <code>ADMIN_PASSWORD</code> sebelum
              deploy ke production.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-muted">Memuat halaman login...</div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
