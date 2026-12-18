import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCatalogModelBySlug } from "@/lib/repository";
import { ModelDetailClient } from "@/components/ModelDetailClient";

async function ModelLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const model = await getCatalogModelBySlug(slug);
  if (!model || !model.isActive) {
    notFound();
  }
  return <ModelDetailClient model={model} />;
}

export default function ModelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6 aspect-square rounded-[32px] bg-sand/70 animate-pulse" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-8 w-32 rounded-full bg-sand/70 animate-pulse" />
              <div className="h-12 w-3/4 rounded-2xl bg-sand/70 animate-pulse" />
              <div className="h-40 rounded-3xl bg-sand/70 animate-pulse" />
            </div>
          </div>
        </div>
      }
    >
      <ModelLoader params={params} />
    </Suspense>
  );
}
