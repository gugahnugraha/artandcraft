import { CustomFigurineClient } from "@/components/CustomFigurineClient";
import { Badge } from "@/components/ui/Badge";

export const metadata = {
  title: "Custom Studio — Pesan Figurine dari Foto",
  description:
    "Upload foto personal Anda dan kami ubah menjadi figurine 3D eksklusif lengkap dengan tahap approval preview.",
};

export default function CustomPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 max-w-2xl space-y-2">
        <Badge variant="accent">Custom Studio</Badge>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Ubah Foto Personal Jadi Karya 3D
        </h1>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          Unggah foto referensi Anda, pilih gaya dan finishing, lalu tinjau preview
          desain 3D dari studio kami sebelum dicetak dan dikirim ke alamat Anda.
        </p>
      </div>

      <CustomFigurineClient />
    </div>
  );
}
