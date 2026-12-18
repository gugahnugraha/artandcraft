import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUserFromRequest } from "@/lib/auth";
import { findUserById, listOrders } from "@/lib/repository";
import { AccountClient } from "@/components/AccountClient";

export const metadata = {
  title: "Akun Saya",
  description: "Kelola profil, status kreator/perajin, dan riwayat pesanan Anda di artandcraft.id.",
};

async function AccountLoader() {
  const session = await getSessionUserFromRequest();
  if (!session) {
    redirect("/login?next=/account");
  }

  const [freshUser, userOrders] = await Promise.all([
    findUserById(session.id),
    listOrders({ userId: session.id }),
  ]);

  return (
    <AccountClient
      initialUser={freshUser ?? session}
      orders={userOrders}
    />
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-muted">
          Memuat profil akun...
        </div>
      }
    >
      <AccountLoader />
    </Suspense>
  );
}
