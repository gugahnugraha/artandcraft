"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Menu, ShoppingBag, Sparkles, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/gallery", label: "Katalog Karya" },
  { href: "/custom", label: "Custom Studio" },
  { href: "/creators", label: "Kreator" },
  { href: "/orders", label: "Lacak Pesanan" },
  { href: "/account", label: "Akun" },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden md:flex items-center gap-1 rounded-full border border-line/80 bg-surface/80 p-1 backdrop-blur-sm">
      {NAV_LINKS.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(link.href + "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              active
                ? "bg-ink text-surface shadow-xs"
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
    <nav className="hidden md:flex items-center gap-1 rounded-full border border-line/80 bg-surface/80 p-1">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-full px-4 py-1.5 text-sm font-medium text-muted hover:text-ink hover:bg-sand/60 transition-colors"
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
            className={`block rounded-2xl px-3.5 py-2.5 text-sm font-medium ${
              active ? "bg-ink text-surface" : "text-muted hover:bg-sand/50 hover:text-ink"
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
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 text-ink hover:opacity-90 transition-opacity"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-ink via-[#1f2437] to-[#312e81] text-surface shadow-sm font-display text-base font-bold tracking-tighter">
            a&amp;c
          </span>
          <div className="leading-none">
            <span className="font-display text-xl font-bold tracking-tight block">
              artandcraft
            </span>
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-muted">
              Crafted by Hand &amp; Tech
            </span>
          </div>
        </Link>

        <Suspense fallback={<DesktopNavLinksFallback />}>
          <DesktopNavLinks />
        </Suspense>

        <div className="flex items-center gap-2">
          <ThemeToggle />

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
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark transition-colors shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Buat Custom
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
        <div className="md:hidden border-t border-line bg-surface px-4 py-3 space-y-1.5">
          <Suspense fallback={null}>
            <MobileNavLinks onNavigate={() => setMenuOpen(false)} />
          </Suspense>
          <Link
            href="/custom"
            onClick={() => setMenuOpen(false)}
            className="mt-2 block rounded-2xl bg-accent px-3.5 py-2.5 text-center text-sm font-semibold text-white"
          >
            Buat Karya Custom dari Foto
          </Link>
        </div>
      )}
    </header>
  );
}
