import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, MapPin, Sparkles } from "lucide-react";
import { getCreatorBySlug } from "@/lib/creators-data";
import { listCatalogModels } from "@/lib/repository";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ProductCard } from "@/components/ui/ProductCard";

async function CreatorDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const creator = getCreatorBySlug(slug);
  if (!creator) notFound();

  const models = creator.isActive ? await listCatalogModels() : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-12">
      <Link
        href="/creators"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Semua Kreator &amp; Perajin
      </Link>

      <div className="rounded-[32px] border border-line bg-surface p-6 sm:p-10 pedestal-shadow">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl text-white font-display text-2xl font-bold shadow-sm"
              style={{ backgroundColor: creator.accentColor }}
            >
              {creator.name.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
                  {creator.name}
                </h1>
                <Badge variant={creator.isActive ? "sage" : "neutral"}>
                  {creator.badge}
                </Badge>
              </div>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="h-4 w-4 text-accent" />
                {creator.city} • {creator.specialty}
              </p>
            </div>
          </div>

          {creator.isActive ? (
            <ButtonLink href="/custom" variant="primary" size="md">
              <Sparkles className="h-4 w-4" />
              Request Custom ke Studio
            </ButtonLink>
          ) : (
            <ButtonLink href="/creators#gabung" variant="outline" size="md">
              Daftar Sebagai Partner
            </ButtonLink>
          )}
        </div>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          {creator.bio}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3 border-t border-line pt-6">
          {creator.highlights.map((h) => (
            <div key={h} className="flex items-start gap-2 text-xs text-ink">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sage mt-0.5" />
              <span>{h}</span>
            </div>
          ))}
        </div>
      </div>

      {creator.isActive ? (
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            Karya Tersedia ({models.length})
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((m) => (
              <ProductCard key={m.id} model={m} />
            ))}
          </div>
        </section>
      ) : (
        <div className="rounded-[28px] border border-dashed border-line bg-surface p-10 text-center space-y-3">
          <h2 className="font-display text-2xl font-bold text-ink">
            Etalase Segera Dibuka
          </h2>
          <p className="mx-auto max-w-md text-sm text-muted">
            {creator.name} sedang mempersiapkan kurasi karya DIY pertamanya di
            artandcraft.id. Sementara itu, Anda dapat memesan karya 3D di katalog
            aktif kami.
          </p>
          <div className="pt-2">
            <ButtonLink href="/gallery" variant="secondary">
              Lihat Katalog Aktif
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreatorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-muted">
          Memuat profil kreator...
        </div>
      }
    >
      <CreatorDetailLoader params={params} />
    </Suspense>
  );
}
