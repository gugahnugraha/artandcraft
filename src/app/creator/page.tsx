import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  findUserById,
  listCatalogModels,
  listCreatorOrders,
} from "@/lib/repository";
import { CreatorStudioClient } from "@/components/CreatorStudioClient";

export const metadata = {
  title: "Etalase Kreator & Perajin",
  description: "Kelola katalog karya dan pantau pesanan untuk mitra kreator artandcraft.id.",
};

async function CreatorLoader() {
  const session = await getSessionUserFromRequest();
  if (!session) {
    redirect("/login?next=/creator");
  }
  const freshUser = (await findUserById(session.id)) ?? session;
  if (freshUser.role !== "creator" && freshUser.role !== "admin") {
    redirect("/account");
  }

  const [models, orders] = await Promise.all([
    listCatalogModels({ includeInactive: true, creatorId: freshUser.id }),
    listCreatorOrders(freshUser.id),
  ]);

  return (
    <CreatorStudioClient
      user={freshUser}
      initialModels={models}
      initialOrders={orders}
    />
  );
}

export default function CreatorPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-muted">
          Memuat etalase kreator...
        </div>
      }
    >
      <CreatorLoader />
    </Suspense>
  );
}
