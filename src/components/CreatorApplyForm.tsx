"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { Button } from "./ui/Button";

const CRAFT_CATEGORIES = [
  "Cetak 3D & Figurine",
  "Kriya Kayu & Bambu",
  "Resin Art & Diorama",
  "Keramik & Pottery",
  "Kulit & Tekstil DIY",
  "Ilustrasi & Kado Custom",
];

export function CreatorApplyForm() {
  const [studioName, setStudioName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState(CRAFT_CATEGORIES[0]);
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [bio, setBio] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/creators/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studioName,
          contactName,
          email,
          phone,
          city,
          category,
          portfolioUrl: portfolioUrl.trim() || undefined,
          bio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim pendaftaran.");
      }

      setSubmittedId(data.application.id);
      setStudioName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setCity("");
      setPortfolioUrl("");
      setBio("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="rounded-[28px] border border-sage/30 bg-sage/10 p-8 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-sage" />
        <h3 className="font-display text-2xl font-bold text-ink">
          Pendaftaran Kreator Diterima!
        </h3>
        <p className="text-sm text-muted max-w-md mx-auto">
          Terima kasih telah mendaftar untuk bergabung di ekosistem{" "}
          <strong>artandcraft.id</strong>. ID Pengajuan:{" "}
          <span className="font-mono font-semibold text-ink">{submittedId}</span>. Tim
          kurasi kami akan menghubungi Anda melalui WhatsApp/Email.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSubmittedId(null)}
        >
          Daftarkan Studio Lain
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[28px] border border-line bg-surface p-6 sm:p-8 space-y-4 pedestal-shadow"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">
            Nama Studio / Brand Perajin *
          </label>
          <input
            required
            value={studioName}
            onChange={(e) => setStudioName(e.target.value)}
            placeholder="Contoh: Kayu Rindu Studio"
            className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Nama Lengkap *</label>
          <input
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Nama penanggung jawab"
            className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Email *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="studio@email.com"
            className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">No. WhatsApp *</label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0812xxxxxxxx"
            className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Kota Asal *</label>
          <input
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Bandung / Yogyakarta / Surabaya"
            className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Kategori Karya *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            {CRAFT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-ink">
          Link Instagram / Portofolio (Opsional)
        </label>
        <input
          value={portfolioUrl}
          onChange={(e) => setPortfolioUrl(e.target.value)}
          placeholder="https://instagram.com/namastudio"
          className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-ink">
          Ceritakan Karya &amp; Spesialisasi Anda *
        </label>
        <textarea
          required
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Jelaskan jenis karya DIY yang Anda buat, material utama, dan apakah menerima pesanan custom..."
          className="w-full rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
      </div>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Mengirim Pendaftaran...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Kirim Pengajuan Kreator
          </>
        )}
      </Button>
    </form>
  );
}
