import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createCatalogModel, listCatalogModels } from "@/lib/repository";
import { createCatalogModelSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get("category") ?? undefined;
    const search = url.searchParams.get("search") ?? undefined;
    const featuredOnly = url.searchParams.get("featured") === "true";
    const includeInactiveParam = url.searchParams.get("includeInactive") === "true";

    let includeInactive = false;
    if (includeInactiveParam) {
      const admin = await requireAdmin(request);
      includeInactive = Boolean(admin);
    }

    const models = await listCatalogModels({
      category,
      search,
      featuredOnly,
      includeInactive,
    });

    return NextResponse.json({ models });
  } catch (err) {
    console.error("GET /api/models error:", err);
    return NextResponse.json(
      { error: "Gagal memuat galeri model." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createCatalogModelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data model tidak valid." },
        { status: 400 }
      );
    }

    const model = await createCatalogModel(parsed.data);
    return NextResponse.json({ model }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "SLUG_EXISTS") {
      return NextResponse.json(
        { error: "Slug model sudah digunakan." },
        { status: 409 }
      );
    }
    console.error("POST /api/models error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan model." },
      { status: 500 }
    );
  }
}
