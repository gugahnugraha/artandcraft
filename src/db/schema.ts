import {
  pgTable,
  pgEnum,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  serial,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["customer", "creator", "admin"]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending_payment",
  "payment_verification",
  "modeling",
  "printing",
  "finishing",
  "shipped",
  "completed",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "unpaid",
  "pending_verification",
  "paid",
  "failed",
  "refunded",
]);

export const orderItemTypeEnum = pgEnum("order_item_type", [
  "catalog_model",
  "custom_photo",
]);

export const assetKindEnum = pgEnum("asset_kind", [
  "custom_photo",
  "model_thumbnail",
  "payment_proof",
  "preview_render",
]);

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("customer"),
    creatorType: text("creator_type"), // "digital_creator" | "artisan" | null
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("users_email_idx").on(table.email)]
);

export const catalogModels = pgTable(
  "catalog_models",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(), // Karakter, Miniatur, Dekorasi, Aksesori, Hadiah
    basePrice: integer("base_price").notNull(), // Rupiah
    defaultHeightCm: integer("default_height_cm").notNull().default(12),
    estimatedDays: integer("estimated_days").notNull().default(4),
    weightGrams: integer("weight_grams").notNull().default(250),
    printMaterial: text("print_material").notNull().default("resin_hd"),
    thumbnailKey: text("thumbnail_key"), // Object storage key (null -> placeholder art)
    thumbnailUrl: text("thumbnail_url"), // Resolved or static preview identifier
    modelFileKey: text("model_file_key"), // Optional .glb/.stl key in object storage
    accentColor: text("accent_color").notNull().default("#C2593A"),
    motif: text("motif").notNull().default("figurine"), // SVG visual preset for studio showcase
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    creatorId: text("creator_id").references(() => users.id, { onDelete: "set null" }),
    creatorName: text("creator_name").notNull().default("artandcraft Studio"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("catalog_models_slug_idx").on(table.slug),
    index("catalog_models_category_idx").on(table.category),
  ]
);

export const uploadedAssets = pgTable(
  "uploaded_assets",
  {
    id: text("id").primaryKey(),
    objectKey: text("object_key").notNull(),
    originalName: text("original_name").notNull(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    storageDriver: text("storage_driver").notNull(), // "s3" | "local"
    kind: assetKindEnum("kind").notNull(),
    ownerUserId: text("owner_user_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("uploaded_assets_key_idx").on(table.objectKey)]
);

export interface ShippingAddressJson {
  recipientName: string;
  phone: string;
  email: string;
  streetAddress: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
}

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    orderCode: text("order_code").notNull(), // e.g., AC-20261218-4821
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    shippingAddress: jsonb("shipping_address").$type<ShippingAddressJson>().notNull(),
    shippingMethod: text("shipping_method").notNull(), // regular | express | instant_jabodetabek
    shippingCourier: text("shipping_courier").notNull().default("JNE / SiCepat"),
    trackingNumber: text("tracking_number"),
    subtotal: integer("subtotal").notNull(),
    shippingFee: integer("shipping_fee").notNull(),
    totalAmount: integer("total_amount").notNull(),
    totalWeightGrams: integer("total_weight_grams").notNull().default(300),
    paymentMethod: text("payment_method").notNull(), // bank_transfer | qris | midtrans
    paymentStatus: paymentStatusEnum("payment_status").notNull().default("unpaid"),
    paymentProofKey: text("payment_proof_key"),
    paymentReference: text("payment_reference"),
    status: orderStatusEnum("status").notNull().default("pending_payment"),
    customerNotes: text("customer_notes"),
    adminNotes: text("admin_notes"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    shippedAt: timestamp("shipped_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("orders_code_idx").on(table.orderCode),
    index("orders_email_idx").on(table.customerEmail),
    index("orders_status_idx").on(table.status),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    itemType: orderItemTypeEnum("item_type").notNull(),
    modelId: text("model_id").references(() => catalogModels.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    quantity: integer("quantity").notNull().default(1),
    unitPrice: integer("unit_price").notNull(),
    lineTotal: integer("line_total").notNull(),
    weightGrams: integer("weight_grams").notNull().default(250),
    sizeOption: text("size_option").notNull(), // "10cm" | "15cm" | "20cm"
    materialOption: text("material_option").notNull(), // "pla_plus" | "resin_hd" | "resin_tough"
    finishingOption: text("finishing_option").notNull(), // "raw" | "primer" | "painted"
    figurineStyle: text("figurine_style"), // "chibi" | "stylized" | "realistic" | "bust"
    photoKeys: jsonb("photo_keys").$type<string[]>().notNull().default([]),
    previewKeys: jsonb("preview_keys").$type<string[]>().notNull().default([]),
    previewStatus: text("preview_status").notNull().default("none"),
    previewFeedback: text("preview_feedback"),
    previewUpdatedAt: timestamp("preview_updated_at", { withTimezone: true }),
    customNotes: text("custom_notes"),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)]
);

export const orderStatusHistory = pgTable(
  "order_status_history",
  {
    id: serial("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: orderStatusEnum("status").notNull(),
    note: text("note").notNull(),
    actorName: text("actor_name").notNull().default("Sistem"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("order_history_order_idx").on(table.orderId)]
);

export const creatorApplications = pgTable("creator_applications", {
  id: text("id").primaryKey(),
  studioName: text("studio_name").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  category: text("category").notNull(),
  portfolioUrl: text("portfolio_url"),
  bio: text("bio").notNull(),
  status: text("status").notNull().default("pending"), // pending | reviewed | approved
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
