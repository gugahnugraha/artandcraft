import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "artandcraft — Jasa Cetak 3D & Custom Figurine dari Foto",
    template: "%s | artandcraft.id",
  },
  description:
    "Ubah foto personal Anda menjadi figurine 3D eksklusif atau pilih model siap cetak dari galeri artandcraft.id. Cetak Resin HD & PLA+, finishing rapi, kirim seluruh Indonesia.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://artandcraft.id"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
