"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Box, Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";

const NAV_LINKS = [
  { href: "/gallery", label: "Galeri Model" },
  { href: "/custom", label: "Custom dari Foto" },
  { href: "/orders", label: "Lacak Pesanan" },
  { href: "/admin", label: "Admin" },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden md:flex items-center gap-1">
      {NAV_LINKS.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(link.href + "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-sand text-ink"
                : "text-muted hover:text-ink hover:bg-sand/60"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavLinksFallback() {
  return (
    <nav className="hidden md:flex items-center gap-1">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-full px-4 py-2 text-sm font-medium text-muted hover:text-ink hover:bg-sand/60 transition-colors"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileNavLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(link.href + "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`block rounded-xl px-3 py-2.5 text-sm font-medium ${
              active ? "bg-sand text-ink" : "text-muted hover:bg-sand/50 hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export function Navbar() {
  const { totalCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-ink hover:opacity-85 transition-opacity"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-surface shadow-sm">
            <Box className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div className="leading-none">
            <span className="font-display text-xl font-semibold tracking-tight block">
              artandcraft
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
              3D Print Studio
            </span>
          </div>
        </Link>

        <Suspense fallback={<DesktopNavLinksFallback />}>
          <DesktopNavLinks />
        </Suspense>

        <div className="flex items-center gap-2">
          <Link
            href="/checkout"
            className="relative inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:border-ink/30 transition-colors"
            aria-label="Keranjang belanja"
          >
            <ShoppingBag className="h-4 w-4 text-accent" />
            <span className="hidden sm:inline">Keranjang</span>
            {totalCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
                {totalCount}
              </span>
            )}
          </Link>

          <Link
            href="/custom"
            className="hidden sm:inline-flex items-center rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark transition-colors shadow-sm"
          >
            Upload Foto
          </Link>

          <button
            type="button"
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Buka menu navigasi"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-line bg-surface px-4 py-3 space-y-1">
          <Suspense fallback={null}>
            <MobileNavLinks onNavigate={() => setMenuOpen(false)} />
          </Suspense>
          <Link
            href="/custom"
            onClick={() => setMenuOpen(false)}
            className="mt-2 block rounded-xl bg-accent px-3 py-2.5 text-center text-sm font-semibold text-white"
          >
            Upload Foto Jadi Figurine
          </Link>
        </div>
      )}
    </header>
  );
}
