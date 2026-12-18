import { NextResponse } from "next/server";
import { createCreatorApplication } from "@/lib/repository";
import { creatorApplicationSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = creatorApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const application = await createCreatorApplication(parsed.data);
    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    console.error("POST /api/creators/apply error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim pendaftaran kreator." },
      { status: 500 }
    );
  }
}
