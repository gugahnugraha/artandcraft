import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listCreatorApplications } from "@/lib/repository";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  const applications = await listCreatorApplications();
  return NextResponse.json({ applications });
}
