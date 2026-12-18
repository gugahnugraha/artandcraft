import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  getDataSourceMode,
  listCatalogModels,
  listOrders,
} from "@/lib/repository";
import { getStorageDriver } from "@/lib/storage";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminLoader() {
  const user = await getSessionUserFromRequest();
  if (!user || user.role !== "admin") {
    redirect("/login?next=/admin");
  }

  const [orders, models] = await Promise.all([
    listOrders(),
    listCatalogModels({ includeInactive: true }),
  ]);

  return (
    <AdminDashboardClient
      adminUser={user}
      initialOrders={orders}
      initialModels={models}
      dataSourceMode={getDataSourceMode()}
      storageDriver={getStorageDriver()}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-muted">
          Memuat dashboard admin...
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
