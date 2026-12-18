import Link from "next/link";
import { Box } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink text-surface/90">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
              <Box className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl font-semibold tracking-tight text-white">
              artandcraft
            </span>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-surface/70">
            Studio cetak 3D kreatif berbasis di Indonesia. Mengubah foto momen
            personal menjadi figurine fisik maupun mencetak model pilihan dengan
            standar Resin HD 8K dan PLA+ berkualitas tinggi.
          </p>
          <p className="text-xs text-surface/50">
            Domain resmi: <span className="text-surface/80 font-medium">artandcraft.id</span>
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <h3 className="font-semibold text-white">Layanan</h3>
          <ul className="space-y-2 text-surface/70">
            <li>
              <Link href="/custom" className="hover:text-white transition-colors">
                Custom Figurine dari Foto
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-white transition-colors">
                Galeri Model Siap Cetak
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-white transition-colors">
                Lacak Status Pesanan
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-white transition-colors">
                Keranjang &amp; Checkout
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h3 className="font-semibold text-white">Platform &amp; Akun</h3>
          <ul className="space-y-2 text-surface/70">
            <li>
              <Link href="/login" className="hover:text-white transition-colors">
                Masuk / Daftar
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white transition-colors">
                Dashboard Studio Admin
              </Link>
            </li>
            <li>
              <a
                href="/api/health"
                className="hover:text-white transition-colors"
                target="_blank"
                rel="noreferrer"
              >
                Status API
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-surface/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© 2026 artandcraft.id — Seluruh hak cipta dilindungi.</span>
          <span>Siap Web &amp; Ekspansi Aplikasi Android / iOS (API-first)</span>
        </div>
      </div>
    </footer>
  );
}
