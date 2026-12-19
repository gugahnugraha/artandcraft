import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import {
  catalogModels,
  creatorApplications,
  getDb,
  isDatabaseConfigured,
  orderItems,
  orderStatusHistory,
  orders,
  uploadedAssets,
  users,
} from "@/db";
import { buildSeedModelDTOs } from "@/db/seed-data";
import {
  calculateCatalogUnitPrice,
  calculateCustomFigurineUnitPrice,
  calculateShippingFee,
  estimateItemWeight,
  FIGURINE_STYLES,
} from "./pricing";
import { resolvePublicFileUrl } from "./storage";
import type {
  AdminUserListDTO,
  AssetKind,
  CatalogModelDTO,
  CreatorApplicationDTO,
  CreatorType,
  FigurineStyle,
  FinishingOption,
  MaterialOption,
  ModelMotif,
  OrderDTO,
  OrderItemDTO,
  OrderStatus,
  OrderStatusHistoryDTO,
  PaymentMethod,
  PaymentStatus,
  PreviewStatus,
  PublicUserDTO,
  ShippingAddress,
  ShippingMethod,
  SizeOption,
  UserRole,
} from "./types";

interface StoredUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  passwordHash: string;
  role: UserRole;
  creatorType: CreatorType | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StoredOrder extends Omit<OrderDTO, "items" | "history" | "paymentProofUrl"> {
  items: Omit<OrderItemDTO, "photoUrls" | "previewUrls">[];
  history: OrderStatusHistoryDTO[];
}

interface StoredAsset {
  id: string;
  objectKey: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  storageDriver: string;
  kind: AssetKind;
  ownerUserId: string | null;
  createdAt: string;
}

interface LocalStoreData {
  users: StoredUser[];
  models: CatalogModelDTO[];
  orders: StoredOrder[];
  assets: StoredAsset[];
  creatorApplications?: CreatorApplicationDTO[];
  historyCounter: number;
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "store.json");
let memoryStoreCache: LocalStoreData | null = null;

async function readLocalStore(): Promise<LocalStoreData> {
  if (memoryStoreCache) return memoryStoreCache;
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalStoreData;
    memoryStoreCache = parsed;
    return parsed;
  } catch {
    const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@artandcraft.id").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD ?? "artandcraft123";
    const adminName = process.env.ADMIN_NAME ?? "Admin artandcraft";
    const now = new Date().toISOString();
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    const seedModels = buildSeedModelDTOs();
    const demoOrderId = "ord-demo-001";
    const initial: LocalStoreData = {
      users: [
        {
          id: "usr-admin-seed",
          email: adminEmail,
          name: adminName,
          phone: "081234567890",
          passwordHash,
          role: "admin",
          creatorType: null,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
      ],
      models: seedModels,
      assets: [],
      historyCounter: 3,
      orders: [
        {
          id: demoOrderId,
          orderCode: "AC-DEMO-2026",
          userId: null,
          customerName: "Raka Pratama",
          customerEmail: "raka@contoh.id",
          customerPhone: "081298765432",
          shippingAddress: {
            recipientName: "Raka Pratama",
            phone: "081298765432",
            email: "raka@contoh.id",
            streetAddress: "Jl. Kemang Raya No. 18, RT 04/RW 02",
            district: "Mampang Prapatan",
            city: "Jakarta Selatan",
            province: "DKI Jakarta",
            postalCode: "12730",
            notes: "Titip di pos satpam jika rumah kosong.",
          },
          shippingMethod: "regular",
          shippingCourier: "JNE Reg / SiCepat",
          trackingNumber: null,
          subtotal: 211000,
          shippingFee: 20000,
          totalAmount: 231000,
          totalWeightGrams: 180,
          paymentMethod: "qris",
          paymentStatus: "paid",
          paymentProofKey: null,
          paymentReference: "QRIS-DEMO-001",
          status: "printing",
          customerNotes: "Mohon packing bubble wrap ekstra ya.",
          adminNotes: "Sedang dicetak Resin HD 8K di batch malam.",
          paidAt: now,
          shippedAt: null,
          createdAt: now,
          updatedAt: now,
          items: [
            {
              id: "oi-demo-001",
              itemType: "catalog_model",
              modelId: seedModels[0].id,
              title: seedModels[0].title,
              quantity: 1,
              unitPrice: 211000,
              lineTotal: 211000,
              weightGrams: 180,
              sizeOption: "10cm",
              materialOption: "resin_hd",
              finishingOption: "primer",
              figurineStyle: null,
              photoKeys: [],
              previewKeys: [],
              previewStatus: "none",
              previewFeedback: null,
              previewUpdatedAt: null,
              customNotes: null,
            },
          ],
          history: [
            {
              id: 1,
              status: "pending_payment",
              note: "Pesanan berhasil dibuat.",
              actorName: "Sistem",
              createdAt: now,
            },
            {
              id: 2,
              status: "printing",
              note: "Pembayaran terverifikasi, model masuk antrean cetak Resin HD 8K.",
              actorName: "Admin artandcraft",
              createdAt: now,
            },
          ],
        },
      ],
    };

    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(store: LocalStoreData): Promise<void> {
  memoryStoreCache = store;
  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Read-only serverless filesystem fallback (keep in-memory store until DATABASE_URL is configured)
  }
}

export function getDataSourceMode(): "neon" | "local" {
  return isDatabaseConfigured() ? "neon" : "local";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function generateOrderCode(): string {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const rand = crypto.randomInt(1000, 9999);
  return `AC-${ymd}-${rand}`;
}

function mapDbModelToDTO(row: typeof catalogModels.$inferSelect): CatalogModelDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    basePrice: row.basePrice,
    defaultHeightCm: row.defaultHeightCm,
    estimatedDays: row.estimatedDays,
    weightGrams: row.weightGrams,
    printMaterial: row.printMaterial as MaterialOption,
    thumbnailKey: row.thumbnailKey,
    thumbnailUrl: row.thumbnailKey
      ? resolvePublicFileUrl(row.thumbnailKey)
      : row.thumbnailUrl,
    modelFileKey: row.modelFileKey,
    accentColor: row.accentColor,
    motif: row.motif as ModelMotif,
    tags: Array.isArray(row.tags) ? row.tags : [],
    creatorId: row.creatorId ?? null,
    creatorName: row.creatorName || "artandcraft Studio",
    isFeatured: row.isFeatured,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function hydrateOrderDTO(order: StoredOrder): OrderDTO {
  return {
    ...order,
    paymentProofUrl: resolvePublicFileUrl(order.paymentProofKey),
    items: order.items.map((item) => {
      const previewKeys = Array.isArray(item.previewKeys) ? item.previewKeys : [];
      return {
        ...item,
        previewKeys,
        previewStatus: item.previewStatus ?? "none",
        previewFeedback: item.previewFeedback ?? null,
        previewUpdatedAt: item.previewUpdatedAt ?? null,
        photoUrls: item.photoKeys
          .map((k) => resolvePublicFileUrl(k))
          .filter((v): v is string => Boolean(v)),
        previewUrls: previewKeys
          .map((k) => resolvePublicFileUrl(k))
          .filter((v): v is string => Boolean(v)),
      };
    }),
    history: [...order.history].sort((a, b) => a.id - b.id),
  };
}

// ---------- USERS & AUTH ----------

export async function findUserByEmail(
  email: string
): Promise<(PublicUserDTO & { passwordHash: string }) | null> {
  const normalized = email.trim().toLowerCase();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, normalized))
      .limit(1);
    if (rows.length === 0) return null;
    const u = rows[0];
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      phone: u.phone,
      role: u.role,
      creatorType: (u.creatorType as CreatorType | null) ?? null,
      isActive: u.isActive,
      passwordHash: u.passwordHash,
    };
  }

  const store = await readLocalStore();
  const u = store.users.find((x) => x.email.toLowerCase() === normalized);
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    creatorType: u.creatorType ?? null,
    isActive: u.isActive ?? true,
    passwordHash: u.passwordHash,
  };
}

export async function createUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<PublicUserDTO> {
  const normalized = input.email.trim().toLowerCase();
  const existing = await findUserByEmail(normalized);
  if (existing) {
    throw new Error("EMAIL_EXISTS");
  }
  const passwordHash = await bcrypt.hash(input.password, 10);
  const id = `usr-${crypto.randomUUID()}`;
  const now = new Date();

  if (isDatabaseConfigured()) {
    const db = getDb();
    await db.insert(users).values({
      id,
      email: normalized,
      name: input.name.trim(),
      phone: input.phone?.trim() || null,
      passwordHash,
      role: "customer",
      creatorType: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    return {
      id,
      email: normalized,
      name: input.name.trim(),
      phone: input.phone?.trim() || null,
      role: "customer",
      creatorType: null,
      isActive: true,
    };
  }

  const store = await readLocalStore();
  store.users.push({
    id,
    email: normalized,
    name: input.name.trim(),
    phone: input.phone?.trim() || null,
    passwordHash,
    role: "customer",
    creatorType: null,
    isActive: true,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  });
  await writeLocalStore(store);

  return {
    id,
    email: normalized,
    name: input.name.trim(),
    phone: input.phone?.trim() || null,
    role: "customer",
    creatorType: null,
    isActive: true,
  };
}

export async function findUserById(id: string): Promise<PublicUserDTO | null> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (rows.length === 0) return null;
    const u = rows[0];
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      phone: u.phone,
      role: u.role,
      creatorType: (u.creatorType as CreatorType | null) ?? null,
      isActive: u.isActive,
    };
  }

  const store = await readLocalStore();
  const u = store.users.find((x) => x.id === id);
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    creatorType: u.creatorType ?? null,
    isActive: u.isActive ?? true,
  };
}

export async function updateUserProfile(
  id: string,
  input: { name: string; phone?: string | null }
): Promise<PublicUserDTO | null> {
  const now = new Date();
  if (isDatabaseConfigured()) {
    const db = getDb();
    const [u] = await db
      .update(users)
      .set({
        name: input.name.trim(),
        phone: input.phone !== undefined ? input.phone?.trim() || null : undefined,
        updatedAt: now,
      })
      .where(eq(users.id, id))
      .returning();
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      phone: u.phone,
      role: u.role,
      creatorType: (u.creatorType as CreatorType | null) ?? null,
      isActive: u.isActive,
    };
  }

  const store = await readLocalStore();
  const u = store.users.find((x) => x.id === id);
  if (!u) return null;
  u.name = input.name.trim();
  if (input.phone !== undefined) u.phone = input.phone?.trim() || null;
  u.updatedAt = now.toISOString();
  await writeLocalStore(store);
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    creatorType: u.creatorType ?? null,
    isActive: u.isActive ?? true,
  };
}

export async function listUsers(): Promise<AdminUserListDTO[]> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db.select().from(users).orderBy(desc(users.createdAt));
    return rows.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      phone: u.phone,
      role: u.role,
      creatorType: (u.creatorType as CreatorType | null) ?? null,
      isActive: u.isActive,
      createdAt: u.createdAt.toISOString(),
    }));
  }

  const store = await readLocalStore();
  return store.users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    creatorType: u.creatorType ?? null,
    isActive: u.isActive ?? true,
    createdAt: u.createdAt,
  }));
}

export async function adminUpdateUser(
  id: string,
  input: {
    role: UserRole;
    creatorType?: CreatorType | null;
    isActive: boolean;
  }
): Promise<AdminUserListDTO | null> {
  const now = new Date();
  const nextCreatorType =
    input.role === "creator" ? input.creatorType ?? "artisan" : null;

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [u] = await db
      .update(users)
      .set({
        role: input.role,
        creatorType: nextCreatorType,
        isActive: input.isActive,
        updatedAt: now,
      })
      .where(eq(users.id, id))
      .returning();
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      phone: u.phone,
      role: u.role,
      creatorType: (u.creatorType as CreatorType | null) ?? null,
      isActive: u.isActive,
      createdAt: u.createdAt.toISOString(),
    };
  }

  const store = await readLocalStore();
  const u = store.users.find((x) => x.id === id);
  if (!u) return null;
  u.role = input.role;
  u.creatorType = nextCreatorType;
  u.isActive = input.isActive;
  u.updatedAt = now.toISOString();
  await writeLocalStore(store);
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    creatorType: u.creatorType,
    isActive: u.isActive,
    createdAt: u.createdAt,
  };
}

// ---------- CATALOG MODELS ----------

export async function listCatalogModels(filters?: {
  category?: string;
  search?: string;
  featuredOnly?: boolean;
  includeInactive?: boolean;
  creatorId?: string;
}): Promise<CatalogModelDTO[]> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const conditions = [];
    if (!filters?.includeInactive) {
      conditions.push(eq(catalogModels.isActive, true));
    }
    if (filters?.category && filters.category !== "Semua") {
      conditions.push(eq(catalogModels.category, filters.category));
    }
    if (filters?.featuredOnly) {
      conditions.push(eq(catalogModels.isFeatured, true));
    }
    if (filters?.creatorId) {
      conditions.push(eq(catalogModels.creatorId, filters.creatorId));
    }
    if (filters?.search?.trim()) {
      const q = `%${filters.search.trim()}%`;
      conditions.push(
        or(ilike(catalogModels.title, q), ilike(catalogModels.description, q))!
      );
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(catalogModels)
            .where(and(...conditions))
            .orderBy(desc(catalogModels.isFeatured), desc(catalogModels.createdAt))
        : await db
            .select()
            .from(catalogModels)
            .orderBy(desc(catalogModels.isFeatured), desc(catalogModels.createdAt));

    return rows.map(mapDbModelToDTO);
  }

  const store = await readLocalStore();
  const q = filters?.search?.trim().toLowerCase() ?? "";
  return store.models
    .filter((m) => (filters?.includeInactive ? true : m.isActive))
    .filter((m) =>
      filters?.category && filters.category !== "Semua"
        ? m.category === filters.category
        : true
    )
    .filter((m) => (filters?.featuredOnly ? m.isFeatured : true))
    .filter((m) => (filters?.creatorId ? m.creatorId === filters.creatorId : true))
    .filter((m) =>
      q
        ? m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q))
        : true
    )
    .map((m) => ({
      ...m,
      thumbnailUrl: m.thumbnailKey ? resolvePublicFileUrl(m.thumbnailKey) : m.thumbnailUrl,
    }))
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
}

export async function getCatalogModelBySlug(slug: string): Promise<CatalogModelDTO | null> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select()
      .from(catalogModels)
      .where(eq(catalogModels.slug, slug))
      .limit(1);
    return rows.length > 0 ? mapDbModelToDTO(rows[0]) : null;
  }

  const store = await readLocalStore();
  const m = store.models.find((x) => x.slug === slug);
  if (!m) return null;
  return {
    ...m,
    thumbnailUrl: m.thumbnailKey ? resolvePublicFileUrl(m.thumbnailKey) : m.thumbnailUrl,
  };
}

export async function getCatalogModelById(id: string): Promise<CatalogModelDTO | null> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select()
      .from(catalogModels)
      .where(eq(catalogModels.id, id))
      .limit(1);
    return rows.length > 0 ? mapDbModelToDTO(rows[0]) : null;
  }

  const store = await readLocalStore();
  const m = store.models.find((x) => x.id === id);
  if (!m) return null;
  return {
    ...m,
    thumbnailUrl: m.thumbnailKey ? resolvePublicFileUrl(m.thumbnailKey) : m.thumbnailUrl,
  };
}

export async function createCatalogModel(input: {
  title: string;
  slug?: string;
  description: string;
  category: string;
  basePrice: number;
  defaultHeightCm: number;
  estimatedDays: number;
  weightGrams: number;
  printMaterial: MaterialOption;
  thumbnailKey?: string | null;
  accentColor: string;
  motif: ModelMotif;
  tags: string[];
  creatorId?: string | null;
  creatorName?: string;
  isFeatured: boolean;
  isActive: boolean;
}): Promise<CatalogModelDTO> {
  const id = `mdl-${crypto.randomUUID().slice(0, 8)}`;
  const slug = input.slug?.trim() || `${slugify(input.title)}-${crypto.randomInt(10, 99)}`;
  const now = new Date();
  const thumbnailUrl = input.thumbnailKey ? resolvePublicFileUrl(input.thumbnailKey) : null;

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [inserted] = await db
      .insert(catalogModels)
      .values({
        id,
        slug,
        title: input.title,
        description: input.description,
        category: input.category,
        basePrice: input.basePrice,
        defaultHeightCm: input.defaultHeightCm,
        estimatedDays: input.estimatedDays,
        weightGrams: input.weightGrams,
        printMaterial: input.printMaterial,
        thumbnailKey: input.thumbnailKey ?? null,
        thumbnailUrl,
        modelFileKey: null,
        accentColor: input.accentColor,
        motif: input.motif,
        tags: input.tags,
        creatorId: input.creatorId ?? null,
        creatorName: input.creatorName?.trim() || "artandcraft Studio",
        isFeatured: input.isFeatured,
        isActive: input.isActive,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return mapDbModelToDTO(inserted);
  }

  const store = await readLocalStore();
  if (store.models.some((m) => m.slug === slug)) {
    throw new Error("SLUG_EXISTS");
  }
  const model: CatalogModelDTO = {
    id,
    slug,
    title: input.title,
    description: input.description,
    category: input.category,
    basePrice: input.basePrice,
    defaultHeightCm: input.defaultHeightCm,
    estimatedDays: input.estimatedDays,
    weightGrams: input.weightGrams,
    printMaterial: input.printMaterial,
    thumbnailKey: input.thumbnailKey ?? null,
    thumbnailUrl,
    modelFileKey: null,
    accentColor: input.accentColor,
    motif: input.motif,
    tags: input.tags,
    creatorId: input.creatorId ?? null,
    creatorName: input.creatorName?.trim() || "artandcraft Studio",
    isFeatured: input.isFeatured,
    isActive: input.isActive,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  store.models.unshift(model);
  await writeLocalStore(store);
  return model;
}

export async function updateCatalogModel(
  id: string,
  patch: Partial<{
    title: string;
    slug: string;
    description: string;
    category: string;
    basePrice: number;
    defaultHeightCm: number;
    estimatedDays: number;
    weightGrams: number;
    printMaterial: MaterialOption;
    thumbnailKey: string | null;
    accentColor: string;
    motif: ModelMotif;
    tags: string[];
    isFeatured: boolean;
    isActive: boolean;
  }>
): Promise<CatalogModelDTO | null> {
  const now = new Date();
  const nextThumbnailUrl =
    patch.thumbnailKey !== undefined
      ? patch.thumbnailKey
        ? resolvePublicFileUrl(patch.thumbnailKey)
        : null
      : undefined;

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [updated] = await db
      .update(catalogModels)
      .set({
        ...patch,
        ...(nextThumbnailUrl !== undefined ? { thumbnailUrl: nextThumbnailUrl } : {}),
        updatedAt: now,
      })
      .where(eq(catalogModels.id, id))
      .returning();
    return updated ? mapDbModelToDTO(updated) : null;
  }

  const store = await readLocalStore();
  const idx = store.models.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  const current = store.models[idx];
  const updated: CatalogModelDTO = {
    ...current,
    ...patch,
    thumbnailUrl: nextThumbnailUrl !== undefined ? nextThumbnailUrl : current.thumbnailUrl,
    updatedAt: now.toISOString(),
  };
  store.models[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function deleteCatalogModel(id: string): Promise<boolean> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const deleted = await db
      .delete(catalogModels)
      .where(eq(catalogModels.id, id))
      .returning({ id: catalogModels.id });
    return deleted.length > 0;
  }

  const store = await readLocalStore();
  const initialLen = store.models.length;
  store.models = store.models.filter((m) => m.id !== id);
  if (store.models.length === initialLen) return false;
  await writeLocalStore(store);
  return true;
}

// ---------- UPLOADED ASSETS METADATA ----------

export async function recordUploadedAsset(input: {
  objectKey: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  storageDriver: "s3" | "local";
  kind: AssetKind;
  ownerUserId?: string | null;
}): Promise<StoredAsset> {
  const asset: StoredAsset = {
    id: `ast-${crypto.randomUUID()}`,
    objectKey: input.objectKey,
    originalName: input.originalName,
    contentType: input.contentType,
    sizeBytes: input.sizeBytes,
    storageDriver: input.storageDriver,
    kind: input.kind,
    ownerUserId: input.ownerUserId ?? null,
    createdAt: new Date().toISOString(),
  };

  if (isDatabaseConfigured()) {
    const db = getDb();
    await db
      .insert(uploadedAssets)
      .values({
        id: asset.id,
        objectKey: asset.objectKey,
        originalName: asset.originalName,
        contentType: asset.contentType,
        sizeBytes: asset.sizeBytes,
        storageDriver: asset.storageDriver,
        kind: asset.kind,
        ownerUserId: asset.ownerUserId,
      })
      .onConflictDoNothing();
    return asset;
  }

  const store = await readLocalStore();
  if (!store.assets.some((a) => a.objectKey === asset.objectKey)) {
    store.assets.push(asset);
    await writeLocalStore(store);
  }
  return asset;
}

// ---------- ORDERS ----------

export interface CreateOrderInput {
  userId: string | null;
  items: {
    itemType: "catalog_model" | "custom_photo";
    modelId?: string;
    title: string;
    quantity: number;
    sizeOption: SizeOption;
    materialOption: MaterialOption;
    finishingOption: FinishingOption;
    figurineStyle?: FigurineStyle;
    photoKeys: string[];
    customNotes?: string;
  }[];
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  customerNotes?: string;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderDTO> {
  // Always recalculate pricing server-side (never trust client unitPrice!)
  const resolvedItems: Omit<OrderItemDTO, "photoUrls" | "previewUrls">[] = [];
  let subtotal = 0;
  let totalWeightGrams = 0;

  for (const item of input.items) {
    let unitPrice = 0;
    let weightGrams = 200;
    let title = item.title;
    let modelId: string | null = null;

    if (item.itemType === "catalog_model") {
      if (!item.modelId) {
        throw new Error("Model katalog tidak valid.");
      }
      const model = await getCatalogModelById(item.modelId);
      if (!model || !model.isActive) {
        throw new Error(`Model "${item.title}" tidak ditemukan atau tidak tersedia.`);
      }
      modelId = model.id;
      title = model.title;
      unitPrice = calculateCatalogUnitPrice({
        basePrice: model.basePrice,
        sizeOption: item.sizeOption,
        materialOption: item.materialOption,
        finishingOption: item.finishingOption,
      });
      weightGrams = estimateItemWeight(model.weightGrams, item.sizeOption);
    } else {
      const style = item.figurineStyle ?? "chibi";
      const styleInfo =
        FIGURINE_STYLES.find((s) => s.id === style) ?? FIGURINE_STYLES[0];
      unitPrice = calculateCustomFigurineUnitPrice({
        figurineStyle: style,
        sizeOption: item.sizeOption,
        materialOption: item.materialOption,
        finishingOption: item.finishingOption,
      });
      weightGrams = estimateItemWeight(styleInfo.baseWeightGrams, item.sizeOption);
    }

    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;
    totalWeightGrams += weightGrams * item.quantity;

    resolvedItems.push({
      id: `oi-${crypto.randomUUID().slice(0, 10)}`,
      itemType: item.itemType,
      modelId,
      title,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      weightGrams,
      sizeOption: item.sizeOption,
      materialOption: item.materialOption,
      finishingOption: item.finishingOption,
      figurineStyle: item.itemType === "custom_photo" ? item.figurineStyle ?? "chibi" : null,
      photoKeys: item.photoKeys,
      previewKeys: [],
      previewStatus: "none",
      previewFeedback: null,
      previewUpdatedAt: null,
      customNotes: item.customNotes ?? null,
    });
  }

  const shipping = calculateShippingFee({
    shippingMethod: input.shippingMethod,
    totalWeightGrams,
    province: input.shippingAddress.province,
  });

  const totalAmount = subtotal + shipping.fee;
  const orderId = `ord-${crypto.randomUUID().slice(0, 10)}`;
  const orderCode = generateOrderCode();
  const now = new Date();

  const storedOrder: StoredOrder = {
    id: orderId,
    orderCode,
    userId: input.userId,
    customerName: input.shippingAddress.recipientName,
    customerEmail: input.shippingAddress.email.toLowerCase(),
    customerPhone: input.shippingAddress.phone,
    shippingAddress: input.shippingAddress,
    shippingMethod: input.shippingMethod,
    shippingCourier: shipping.courier,
    trackingNumber: null,
    subtotal,
    shippingFee: shipping.fee,
    totalAmount,
    totalWeightGrams,
    paymentMethod: input.paymentMethod,
    paymentStatus: "unpaid",
    paymentProofKey: null,
    paymentReference: null,
    status: "pending_payment",
    customerNotes: input.customerNotes ?? null,
    adminNotes: null,
    paidAt: null,
    shippedAt: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    items: resolvedItems,
    history: [
      {
        id: 1,
        status: "pending_payment",
        note: "Pesanan berhasil dibuat dan menunggu pembayaran.",
        actorName: "Sistem",
        createdAt: now.toISOString(),
      },
    ],
  };

  if (isDatabaseConfigured()) {
    const db = getDb();
    await db.insert(orders).values({
      id: orderId,
      orderCode,
      userId: storedOrder.userId,
      customerName: storedOrder.customerName,
      customerEmail: storedOrder.customerEmail,
      customerPhone: storedOrder.customerPhone,
      shippingAddress: storedOrder.shippingAddress,
      shippingMethod: storedOrder.shippingMethod,
      shippingCourier: storedOrder.shippingCourier,
      trackingNumber: null,
      subtotal,
      shippingFee: shipping.fee,
      totalAmount,
      totalWeightGrams,
      paymentMethod: storedOrder.paymentMethod,
      paymentStatus: "unpaid",
      paymentProofKey: null,
      paymentReference: null,
      status: "pending_payment",
      customerNotes: storedOrder.customerNotes,
      adminNotes: null,
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(orderItems).values(
      resolvedItems.map((it) => ({
        id: it.id,
        orderId,
        itemType: it.itemType,
        modelId: it.modelId,
        title: it.title,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        lineTotal: it.lineTotal,
        weightGrams: it.weightGrams,
        sizeOption: it.sizeOption,
        materialOption: it.materialOption,
        finishingOption: it.finishingOption,
        figurineStyle: it.figurineStyle,
        photoKeys: it.photoKeys,
        previewKeys: it.previewKeys,
        previewStatus: it.previewStatus,
        previewFeedback: it.previewFeedback,
        customNotes: it.customNotes,
      }))
    );

    const [h] = await db
      .insert(orderStatusHistory)
      .values({
        orderId,
        status: "pending_payment",
        note: "Pesanan berhasil dibuat dan menunggu pembayaran.",
        actorName: "Sistem",
      })
      .returning();

    storedOrder.history = [
      {
        id: h.id,
        status: h.status,
        note: h.note,
        actorName: h.actorName,
        createdAt: h.createdAt.toISOString(),
      },
    ];
    return hydrateOrderDTO(storedOrder);
  }

  const store = await readLocalStore();
  store.historyCounter += 1;
  storedOrder.history[0].id = store.historyCounter;
  store.orders.unshift(storedOrder);
  await writeLocalStore(store);
  return hydrateOrderDTO(storedOrder);
}

async function hydrateDbOrders(rows: (typeof orders.$inferSelect)[]): Promise<OrderDTO[]> {
  if (rows.length === 0) return [];
  const db = getDb();
  const orderIds = rows.map((r) => r.id);

  const itemsRows = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds));

  const historyRows = await db
    .select()
    .from(orderStatusHistory)
    .where(inArray(orderStatusHistory.orderId, orderIds));

  return rows.map((row) => {
    const items = itemsRows
      .filter((i) => i.orderId === row.id)
      .map((i) => ({
        id: i.id,
        itemType: i.itemType,
        modelId: i.modelId,
        title: i.title,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
        weightGrams: i.weightGrams,
        sizeOption: i.sizeOption as SizeOption,
        materialOption: i.materialOption as MaterialOption,
        finishingOption: i.finishingOption as FinishingOption,
        figurineStyle: i.figurineStyle as FigurineStyle | null,
        photoKeys: Array.isArray(i.photoKeys) ? i.photoKeys : [],
        previewKeys: Array.isArray(i.previewKeys) ? i.previewKeys : [],
        previewStatus: (i.previewStatus as PreviewStatus) ?? "none",
        previewFeedback: i.previewFeedback ?? null,
        previewUpdatedAt: i.previewUpdatedAt ? i.previewUpdatedAt.toISOString() : null,
        customNotes: i.customNotes,
      }));

    const history = historyRows
      .filter((h) => h.orderId === row.id)
      .map((h) => ({
        id: h.id,
        status: h.status,
        note: h.note,
        actorName: h.actorName,
        createdAt: h.createdAt.toISOString(),
      }));

    return hydrateOrderDTO({
      id: row.id,
      orderCode: row.orderCode,
      userId: row.userId,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      customerPhone: row.customerPhone,
      shippingAddress: row.shippingAddress,
      shippingMethod: row.shippingMethod as ShippingMethod,
      shippingCourier: row.shippingCourier,
      trackingNumber: row.trackingNumber,
      subtotal: row.subtotal,
      shippingFee: row.shippingFee,
      totalAmount: row.totalAmount,
      totalWeightGrams: row.totalWeightGrams,
      paymentMethod: row.paymentMethod as PaymentMethod,
      paymentStatus: row.paymentStatus,
      paymentProofKey: row.paymentProofKey,
      paymentReference: row.paymentReference,
      status: row.status,
      customerNotes: row.customerNotes,
      adminNotes: row.adminNotes,
      paidAt: row.paidAt ? row.paidAt.toISOString() : null,
      shippedAt: row.shippedAt ? row.shippedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      items,
      history,
    });
  });
}

export async function listOrders(options?: {
  userId?: string;
  email?: string;
  status?: OrderStatus;
  search?: string;
}): Promise<OrderDTO[]> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const conditions = [];
    if (options?.userId) conditions.push(eq(orders.userId, options.userId));
    if (options?.email) conditions.push(eq(orders.customerEmail, options.email.toLowerCase()));
    if (options?.status) conditions.push(eq(orders.status, options.status));
    if (options?.search?.trim()) {
      const q = `%${options.search.trim()}%`;
      conditions.push(
        or(
          ilike(orders.orderCode, q),
          ilike(orders.customerName, q),
          ilike(orders.customerEmail, q)
        )!
      );
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(orders)
            .where(and(...conditions))
            .orderBy(desc(orders.createdAt))
        : await db.select().from(orders).orderBy(desc(orders.createdAt));

    return hydrateDbOrders(rows);
  }

  const store = await readLocalStore();
  const q = options?.search?.trim().toLowerCase() ?? "";
  return store.orders
    .filter((o) => (options?.userId ? o.userId === options.userId : true))
    .filter((o) =>
      options?.email ? o.customerEmail.toLowerCase() === options.email.toLowerCase() : true
    )
    .filter((o) => (options?.status ? o.status === options.status : true))
    .filter((o) =>
      q
        ? o.orderCode.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q)
        : true
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(hydrateOrderDTO);
}

export async function getOrderByCode(orderCode: string): Promise<OrderDTO | null> {
  const code = orderCode.trim().toUpperCase();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.orderCode, code))
      .limit(1);
    if (rows.length === 0) return null;
    const [dto] = await hydrateDbOrders(rows);
    return dto ?? null;
  }

  const store = await readLocalStore();
  const found = store.orders.find((o) => o.orderCode.toUpperCase() === code);
  return found ? hydrateOrderDTO(found) : null;
}

export async function submitOrderPaymentProof(
  orderCode: string,
  input: { paymentProofKey: string; paymentReference?: string }
): Promise<OrderDTO | null> {
  const code = orderCode.trim().toUpperCase();
  const now = new Date();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const existing = await db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.orderCode, code))
      .limit(1);
    if (existing.length === 0) return null;

    await db
      .update(orders)
      .set({
        paymentProofKey: input.paymentProofKey,
        paymentReference: input.paymentReference ?? null,
        paymentStatus: "pending_verification",
        status: "payment_verification",
        updatedAt: now,
      })
      .where(eq(orders.id, existing[0].id));

    await db.insert(orderStatusHistory).values({
      orderId: existing[0].id,
      status: "payment_verification",
      note: "Bukti pembayaran diunggah pelanggan. Menunggu verifikasi admin.",
      actorName: "Pelanggan",
    });

    return getOrderByCode(code);
  }

  const store = await readLocalStore();
  const found = store.orders.find((o) => o.orderCode.toUpperCase() === code);
  if (!found) return null;

  found.paymentProofKey = input.paymentProofKey;
  found.paymentReference = input.paymentReference ?? null;
  found.paymentStatus = "pending_verification";
  if (found.status === "pending_payment") {
    found.status = "payment_verification";
  }
  found.updatedAt = now.toISOString();
  store.historyCounter += 1;
  found.history.push({
    id: store.historyCounter,
    status: found.status,
    note: "Bukti pembayaran diunggah pelanggan. Menunggu verifikasi admin.",
    actorName: "Pelanggan",
    createdAt: now.toISOString(),
  });
  await writeLocalStore(store);
  return hydrateOrderDTO(found);
}

export async function uploadItemPreviewRenders(
  orderId: string,
  input: {
    itemId: string;
    previewKeys: string[];
    note?: string;
    actorName: string;
  }
): Promise<OrderDTO | null> {
  const now = new Date();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);
    if (orderRows.length === 0) return null;
    const order = orderRows[0];

    const updatedItems = await db
      .update(orderItems)
      .set({
        previewKeys: input.previewKeys,
        previewStatus: "pending_approval",
        previewFeedback: null,
        previewUpdatedAt: now,
      })
      .where(and(eq(orderItems.id, input.itemId), eq(orderItems.orderId, orderId)))
      .returning();

    if (updatedItems.length === 0) return null;

    const nextOrderStatus: OrderStatus =
      order.status === "payment_verification" || order.status === "pending_payment"
        ? "modeling"
        : order.status;

    await db
      .update(orders)
      .set({ status: nextOrderStatus, updatedAt: now })
      .where(eq(orders.id, orderId));

    await db.insert(orderStatusHistory).values({
      orderId,
      status: nextOrderStatus,
      note:
        input.note?.trim() ||
        `Preview 3D untuk "${updatedItems[0].title}" diunggah studio â€” menunggu persetujuan pelanggan.`,
      actorName: input.actorName,
    });

    const refreshed = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);
    const [dto] = await hydrateDbOrders(refreshed);
    return dto ?? null;
  }

  const store = await readLocalStore();
  const found = store.orders.find((o) => o.id === orderId);
  if (!found) return null;

  const targetItem = found.items.find((i) => i.id === input.itemId);
  if (!targetItem) return null;

  targetItem.previewKeys = input.previewKeys;
  targetItem.previewStatus = "pending_approval";
  targetItem.previewFeedback = null;
  targetItem.previewUpdatedAt = now.toISOString();

  if (found.status === "payment_verification" || found.status === "pending_payment") {
    found.status = "modeling";
  }
  found.updatedAt = now.toISOString();

  store.historyCounter += 1;
  found.history.push({
    id: store.historyCounter,
    status: found.status,
    note:
      input.note?.trim() ||
      `Preview 3D untuk "${targetItem.title}" diunggah studio â€” menunggu persetujuan pelanggan.`,
    actorName: input.actorName,
    createdAt: now.toISOString(),
  });
  await writeLocalStore(store);
  return hydrateOrderDTO(found);
}

export async function submitPreviewDecision(
  orderCode: string,
  input: {
    itemId: string;
    decision: "approve" | "request_revision";
    feedback?: string;
  }
): Promise<OrderDTO | null> {
  const code = orderCode.trim().toUpperCase();
  const now = new Date();
  const nextPreviewStatus: PreviewStatus =
    input.decision === "approve" ? "approved" : "revision_requested";

  if (isDatabaseConfigured()) {
    const db = getDb();
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.orderCode, code))
      .limit(1);
    if (orderRows.length === 0) return null;
    const order = orderRows[0];

    const updatedItems = await db
      .update(orderItems)
      .set({
        previewStatus: nextPreviewStatus,
        previewFeedback:
          input.decision === "request_revision" ? input.feedback?.trim() || null : null,
        previewUpdatedAt: now,
      })
      .where(and(eq(orderItems.id, input.itemId), eq(orderItems.orderId, order.id)))
      .returning();

    if (updatedItems.length === 0) return null;

    const allItems = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    const hasPendingOrRevision = allItems.some(
      (it) =>
        it.previewStatus === "pending_approval" ||
        it.previewStatus === "revision_requested"
    );

    let nextOrderStatus: OrderStatus = order.status;
    if (input.decision === "approve" && order.status === "modeling" && !hasPendingOrRevision) {
      nextOrderStatus = "printing";
    } else if (input.decision === "request_revision" && order.status === "printing") {
      nextOrderStatus = "modeling";
    }

    await db
      .update(orders)
      .set({ status: nextOrderStatus, updatedAt: now })
      .where(eq(orders.id, order.id));

    const historyNote =
      input.decision === "approve"
        ? `Pelanggan menyetujui preview 3D "${updatedItems[0].title}".${
            nextOrderStatus === "printing" ? " Pesanan otomatis masuk antrean cetak 3D." : ""
          }`
        : `Pelanggan meminta revisi preview 3D "${updatedItems[0].title}": ${input.feedback?.trim()}`;

    await db.insert(orderStatusHistory).values({
      orderId: order.id,
      status: nextOrderStatus,
      note: historyNote,
      actorName: "Pelanggan",
    });

    const refreshed = await db
      .select()
      .from(orders)
      .where(eq(orders.id, order.id))
      .limit(1);
    const [dto] = await hydrateDbOrders(refreshed);
    return dto ?? null;
  }

  const store = await readLocalStore();
  const found = store.orders.find((o) => o.orderCode.toUpperCase() === code);
  if (!found) return null;

  const targetItem = found.items.find((i) => i.id === input.itemId);
  if (!targetItem) return null;

  targetItem.previewStatus = nextPreviewStatus;
  targetItem.previewFeedback =
    input.decision === "request_revision" ? input.feedback?.trim() || null : null;
  targetItem.previewUpdatedAt = now.toISOString();

  const hasPendingOrRevision = found.items.some(
    (it) =>
      it.previewStatus === "pending_approval" ||
      it.previewStatus === "revision_requested"
  );

  if (input.decision === "approve" && found.status === "modeling" && !hasPendingOrRevision) {
    found.status = "printing";
  } else if (input.decision === "request_revision" && found.status === "printing") {
    found.status = "modeling";
  }
  found.updatedAt = now.toISOString();

  store.historyCounter += 1;
  found.history.push({
    id: store.historyCounter,
    status: found.status,
    note:
      input.decision === "approve"
        ? `Pelanggan menyetujui preview 3D "${targetItem.title}".${
            found.status === "printing" ? " Pesanan otomatis masuk antrean cetak 3D." : ""
          }`
        : `Pelanggan meminta revisi preview 3D "${targetItem.title}": ${input.feedback?.trim()}`,
    actorName: "Pelanggan",
    createdAt: now.toISOString(),
  });

  await writeLocalStore(store);
  return hydrateOrderDTO(found);
}

export async function updateOrderStatus(
  orderId: string,
  input: {
    status: OrderStatus;
    paymentStatus?: PaymentStatus;
    trackingNumber?: string | null;
    adminNotes?: string | null;
    note?: string;
    actorName: string;
  }
): Promise<OrderDTO | null> {
  const now = new Date();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const existingRows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);
    if (existingRows.length === 0) return null;
    const prev = existingRows[0];

    const nextPaymentStatus = input.paymentStatus ?? prev.paymentStatus;
    const paidAt =
      nextPaymentStatus === "paid" && !prev.paidAt ? now : prev.paidAt;
    const shippedAt =
      input.status === "shipped" && !prev.shippedAt ? now : prev.shippedAt;

    await db
      .update(orders)
      .set({
        status: input.status,
        paymentStatus: nextPaymentStatus,
        trackingNumber:
          input.trackingNumber !== undefined ? input.trackingNumber : prev.trackingNumber,
        adminNotes: input.adminNotes !== undefined ? input.adminNotes : prev.adminNotes,
        paidAt,
        shippedAt,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId));

    await db.insert(orderStatusHistory).values({
      orderId,
      status: input.status,
      note:
        input.note?.trim() ||
        `Status diperbarui menjadi ${input.status.replace(/_/g, " ")}.`,
      actorName: input.actorName,
    });

    const refreshed = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);
    const [dto] = await hydrateDbOrders(refreshed);
    return dto ?? null;
  }

  const store = await readLocalStore();
  const found = store.orders.find((o) => o.id === orderId);
  if (!found) return null;

  found.status = input.status;
  if (input.paymentStatus) found.paymentStatus = input.paymentStatus;
  if (input.paymentStatus === "paid" && !found.paidAt) {
    found.paidAt = now.toISOString();
  }
  if (input.status === "shipped" && !found.shippedAt) {
    found.shippedAt = now.toISOString();
  }
  if (input.trackingNumber !== undefined) found.trackingNumber = input.trackingNumber;
  if (input.adminNotes !== undefined) found.adminNotes = input.adminNotes;
  found.updatedAt = now.toISOString();

  store.historyCounter += 1;
  found.history.push({
    id: store.historyCounter,
    status: input.status,
    note:
      input.note?.trim() ||
      `Status diperbarui menjadi ${input.status.replace(/_/g, " ")}.`,
    actorName: input.actorName,
    createdAt: now.toISOString(),
  });
  await writeLocalStore(store);
  return hydrateOrderDTO(found);
}

// ---------- CREATOR APPLICATIONS ----------

export async function createCreatorApplication(input: {
  studioName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  category: string;
  portfolioUrl?: string;
  bio: string;
}) {
  const id = `crt-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [inserted] = await db
      .insert(creatorApplications)
      .values({
        id,
        studioName: input.studioName,
        contactName: input.contactName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        city: input.city,
        category: input.category,
        portfolioUrl: input.portfolioUrl || null,
        bio: input.bio,
        status: "pending",
        createdAt: now,
      })
      .returning();

    return {
      ...inserted,
      createdAt: inserted.createdAt.toISOString(),
    };
  }

  const app: CreatorApplicationDTO = {
    id,
    studioName: input.studioName,
    contactName: input.contactName,
    email: input.email.toLowerCase(),
    phone: input.phone,
    city: input.city,
    category: input.category,
    portfolioUrl: input.portfolioUrl || null,
    bio: input.bio,
    status: "pending",
    createdAt: now.toISOString(),
  };

  const store = await readLocalStore();
  if (!store.creatorApplications) store.creatorApplications = [];
  store.creatorApplications.unshift(app);
  await writeLocalStore(store);
  return app;
}

export async function listCreatorApplications(): Promise<CreatorApplicationDTO[]> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select()
      .from(creatorApplications)
      .orderBy(desc(creatorApplications.createdAt));
    return rows.map((r) => ({
      ...r,
      status: (r.status as "pending" | "approved" | "rejected") ?? "pending",
      createdAt: r.createdAt.toISOString(),
    }));
  }

  const store = await readLocalStore();
  return store.creatorApplications ?? [];
}

export async function reviewCreatorApplication(
  id: string,
  input: { status: "approved" | "rejected"; creatorType: CreatorType }
): Promise<{ application: CreatorApplicationDTO; promotedUser: boolean } | null> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const [updated] = await db
      .update(creatorApplications)
      .set({ status: input.status })
      .where(eq(creatorApplications.id, id))
      .returning();
    if (!updated) return null;

    let promotedUser = false;
    if (input.status === "approved") {
      const matched = await db
        .select({ id: users.id, role: users.role })
        .from(users)
        .where(eq(users.email, updated.email.toLowerCase()))
        .limit(1);
      if (matched.length > 0 && matched[0].role === "customer") {
        await db
          .update(users)
          .set({
            role: "creator",
            creatorType: input.creatorType,
            updatedAt: new Date(),
          })
          .where(eq(users.id, matched[0].id));
        promotedUser = true;
      }
    }

    return {
      application: {
        ...updated,
        status: updated.status as "pending" | "approved" | "rejected",
        createdAt: updated.createdAt.toISOString(),
      },
      promotedUser,
    };
  }

  const store = await readLocalStore();
  const list = store.creatorApplications ?? [];
  const found = list.find((a) => a.id === id);
  if (!found) return null;

  found.status = input.status;
  let promotedUser = false;
  if (input.status === "approved") {
    const u = store.users.find(
      (x) => x.email.toLowerCase() === found.email.toLowerCase()
    );
    if (u && u.role === "customer") {
      u.role = "creator";
      u.creatorType = input.creatorType;
      u.updatedAt = new Date().toISOString();
      promotedUser = true;
    }
  }
  await writeLocalStore(store);
  return { application: found, promotedUser };
}

export async function listCreatorOrders(creatorId: string): Promise<OrderDTO[]> {
  const creatorModels = await listCatalogModels({
    includeInactive: true,
    creatorId,
  });
  const modelIdSet = new Set(creatorModels.map((m) => m.id));
  if (modelIdSet.size === 0) return [];

  const allOrders = await listOrders();
  return allOrders
    .filter((order) =>
      order.items.some((item) => item.modelId && modelIdSet.has(item.modelId))
    )
    .map((order) => ({
      ...order,
      adminNotes: null,
      items: order.items.filter(
        (item) => item.modelId && modelIdSet.has(item.modelId)
      ),
    }));
}
