import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink text-surface/90">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-indigo-600 text-white font-display text-base font-bold tracking-tighter">
              a&amp;c
            </span>
            <div>
              <span className="font-display text-2xl font-bold tracking-tight text-white block leading-none">
                artandcraft
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-surface/60">
                Crafted by Hand &amp; Tech
              </span>
            </div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-surface/75">
            Dari tangan perajin hingga presisi 3D — wujudkan imajinasi jadi karya
            nyata. Marketplace kurasi seni DIY, dekorasi estetik, dan custom
            figurine di Indonesia.
          </p>
          <p className="text-xs text-surface/50">
            Platform resmi: <span className="text-surface/85 font-semibold">artandcraft.id</span>
          </p>
        </div>

        <div className="md:col-span-2 space-y-3 text-sm">
          <h3 className="font-semibold text-white">Jelajahi</h3>
          <ul className="space-y-2 text-surface/70">
            <li>
              <Link href="/gallery" className="hover:text-white transition-colors">
                Katalog Karya
              </Link>
            </li>
            <li>
              <Link href="/custom" className="hover:text-white transition-colors">
                Custom Figurine
              </Link>
            </li>
            <li>
              <Link href="/creators" className="hover:text-white transition-colors">
                Kreator &amp; Gabung Perajin
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-white transition-colors">
                Lacak Pesanan
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-white transition-colors">
                Keranjang
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3 text-sm">
          <h3 className="font-semibold text-white">Kategori &amp; Ekosistem</h3>
          <ul className="space-y-2 text-surface/70">
            <li>Cetak 3D &amp; Custom Figurine (Aktif)</li>
            <li className="text-surface/45">Keramik &amp; Dekorasi Kayu (Segera)</li>
            <li className="text-surface/45">Resin Art &amp; Diorama (Segera)</li>
            <li className="text-surface/45">Lapak Perajin Lokal (Segera)</li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3 text-sm">
          <h3 className="font-semibold text-white">Studio</h3>
          <ul className="space-y-2 text-surface/70">
            <li>
              <Link href="/login" className="hover:text-white transition-colors">
                Masuk / Daftar
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white transition-colors">
                Dashboard Admin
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
          <span>© 2026 artandcraft.id — Dibangun untuk para kreator &amp; perajin Indonesia.</span>
          <span>Web Platform • Siap Ekspansi Android &amp; iOS</span>
        </div>
      </div>
    </footer>
  );
}
