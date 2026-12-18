import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { adminUpdateUser } from "@/lib/repository";
import { adminUpdateUserSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/users/[id]">
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  try {
    const { id } = await ctx.params;
    if (id === admin.id) {
      return NextResponse.json(
        { error: "Anda tidak dapat mengubah status/role akun admin Anda sendiri." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = adminUpdateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
        { status: 400 }
      );
    }

    const updated = await adminUpdateUser(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("PATCH /api/admin/users/[id] error:", err);
    return NextResponse.json({ error: "Gagal memperbarui pengguna." }, { status: 500 });
  }
}
