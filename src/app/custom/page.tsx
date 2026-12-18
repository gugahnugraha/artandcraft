import { CustomFigurineClient } from "@/components/CustomFigurineClient";

export const metadata = {
  title: "Custom Figurine dari Foto",
  description:
    "Upload foto personal Anda dan kami ubah menjadi figurine 3D eksklusif siap pajang.",
};

export default function CustomPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Layanan Unggulan
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-ink">
          Ubah Foto Personal Jadi Figurine 3D
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Cukup unggah foto Anda, pilih gaya dan finishing, lalu kami pahat menjadi
          model 3D dan cetak dengan detail tinggi di studio artandcraft.
        </p>
      </div>

      <CustomFigurineClient />
    </div>
  );
}
