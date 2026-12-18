import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { catalogModels, getDb, isDatabaseConfigured, users } from "./index";
import { SEED_MODELS } from "./seed-data";

async function seed() {
  if (!isDatabaseConfigured()) {
    console.error(
      "DATABASE_URL belum diset. Isi DATABASE_URL Neon Postgres di .env.local terlebih dahulu."
    );
    process.exit(1);
  }

  const db = getDb();

  // Seed admin user
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@artandcraft.id").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "artandcraft123";
  const adminName = process.env.ADMIN_NAME ?? "Admin artandcraft";

  const existingAdmin = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await db.insert(users).values({
      id: `usr-${crypto.randomUUID()}`,
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: "admin",
    });
    console.log(`Admin dibuat: ${adminEmail}`);
  } else {
    console.log(`Admin sudah ada: ${adminEmail}`);
  }

  // Seed catalog models (upsert by slug)
  for (const model of SEED_MODELS) {
    const existing = await db
      .select({ id: catalogModels.id })
      .from(catalogModels)
      .where(eq(catalogModels.slug, model.slug))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(catalogModels).values({
        ...model,
        thumbnailKey: null,
        thumbnailUrl: null,
        modelFileKey: null,
        isActive: true,
      });
      console.log(`Model ditambahkan: ${model.title}`);
    } else {
      console.log(`Model dilewati (sudah ada): ${model.slug}`);
    }
  }

  console.log("Seeding Neon Postgres selesai.");
}

seed().catch((err) => {
  console.error("Gagal seeding database:", err);
  process.exit(1);
});
