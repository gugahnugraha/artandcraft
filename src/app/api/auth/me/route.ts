import { NextResponse } from "next/server";
import {
  getSessionCookieOptions,
  getSessionUserFromRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { findUserById, updateUserProfile } from "@/lib/repository";
import { updateProfileSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const session = await getSessionUserFromRequest(request);
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const fresh = await findUserById(session.id);
  return NextResponse.json({ user: fresh ?? session });
}

export async function PATCH(request: Request) {
  const session = await getSessionUserFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data profil tidak valid." },
        { status: 400 }
      );
    }

    const updated = await updateUserProfile(session.id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
    }

    const token = await signSessionToken(updated);
    const response = NextResponse.json({ user: updated });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (err) {
    console.error("PATCH /api/auth/me error:", err);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}
