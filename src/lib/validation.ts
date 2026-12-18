import { z } from "zod";

export const sizeOptionSchema = z.enum(["10cm", "15cm", "20cm"]);
export const materialOptionSchema = z.enum(["pla_plus", "resin_hd", "resin_tough"]);
export const finishingOptionSchema = z.enum(["raw", "primer", "painted"]);
export const figurineStyleSchema = z.enum(["chibi", "stylized", "realistic", "bust"]);
export const shippingMethodSchema = z.enum(["regular", "express", "instant_jabodetabek"]);
export const paymentMethodSchema = z.enum(["bank_transfer", "qris", "midtrans"]);
export const orderStatusSchema = z.enum([
  "pending_payment",
  "payment_verification",
  "modeling",
  "printing",
  "finishing",
  "shipped",
  "completed",
  "cancelled",
]);
export const paymentStatusSchema = z.enum([
  "unpaid",
  "pending_verification",
  "paid",
  "failed",
  "refunded",
]);
export const assetKindSchema = z.enum([
  "custom_photo",
  "model_thumbnail",
  "payment_proof",
  "preview_render",
]);
export const modelMotifSchema = z.enum([
  "figurine",
  "chibi",
  "bust",
  "mecha",
  "vase",
  "lamp",
  "dragon",
  "keychain",
]);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().trim().email("Format email tidak valid").max(120),
  phone: z.string().trim().min(8, "Nomor WhatsApp/HP minimal 8 digit").max(25).optional(),
  password: z.string().min(6, "Password minimal 6 karakter").max(120),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const shippingAddressSchema = z.object({
  recipientName: z.string().trim().min(2, "Nama penerima wajib diisi").max(100),
  phone: z.string().trim().min(8, "Nomor HP penerima wajib diisi").max(25),
  email: z.string().trim().email("Email tidak valid").max(120),
  streetAddress: z.string().trim().min(8, "Alamat lengkap wajib diisi").max(300),
  district: z.string().trim().min(2, "Kecamatan wajib diisi").max(80),
  city: z.string().trim().min(2, "Kota/Kabupaten wajib diisi").max(80),
  province: z.string().trim().min(2, "Provinsi wajib diisi").max(80),
  postalCode: z.string().trim().min(4, "Kode pos wajib diisi").max(12),
  notes: z.string().trim().max(300).optional(),
});

export const createOrderItemSchema = z
  .object({
    itemType: z.enum(["catalog_model", "custom_photo"]),
    modelId: z.string().trim().optional(),
    title: z.string().trim().min(2).max(120),
    quantity: z.number().int().min(1).max(20),
    sizeOption: sizeOptionSchema,
    materialOption: materialOptionSchema,
    finishingOption: finishingOptionSchema,
    figurineStyle: figurineStyleSchema.optional(),
    photoKeys: z.array(z.string().trim()).max(5).default([]),
    customNotes: z.string().trim().max(500).optional(),
  })
  .superRefine((item, ctx) => {
    if (item.itemType === "catalog_model" && !item.modelId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "modelId wajib untuk item dari galeri",
        path: ["modelId"],
      });
    }
    if (item.itemType === "custom_photo") {
      if (!item.figurineStyle) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Gaya figurine wajib dipilih",
          path: ["figurineStyle"],
        });
      }
      if (item.photoKeys.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Minimal 1 foto wajib diunggah untuk figurine custom",
          path: ["photoKeys"],
        });
      }
    }
  });

export const createOrderSchema = z.object({
  items: z.array(createOrderItemSchema).min(1, "Keranjang tidak boleh kosong").max(20),
  shippingAddress: shippingAddressSchema,
  shippingMethod: shippingMethodSchema,
  paymentMethod: paymentMethodSchema,
  customerNotes: z.string().trim().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema.optional(),
  trackingNumber: z.string().trim().max(80).nullable().optional(),
  adminNotes: z.string().trim().max(500).nullable().optional(),
  note: z.string().trim().min(1).max(300).optional(),
});

export const paymentProofSchema = z.object({
  paymentProofKey: z.string().trim().min(3),
  paymentReference: z.string().trim().max(100).optional(),
});

export const createCatalogModelSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
    .optional(),
  description: z.string().trim().min(10).max(1000),
  category: z.string().trim().min(2).max(40),
  basePrice: z.number().int().min(10000).max(50000000),
  defaultHeightCm: z.number().int().min(3).max(100).default(12),
  estimatedDays: z.number().int().min(1).max(60).default(4),
  weightGrams: z.number().int().min(20).max(20000).default(250),
  printMaterial: materialOptionSchema.default("resin_hd"),
  thumbnailKey: z.string().trim().nullable().optional(),
  accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#C2593A"),
  motif: modelMotifSchema.default("figurine"),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const updateCatalogModelSchema = createCatalogModelSchema.partial();

export const presignUploadSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  contentType: z.enum(["image/jpeg", "image/jpg", "image/png", "image/webp"]),
  sizeBytes: z.number().int().min(1).max(10 * 1024 * 1024),
  kind: assetKindSchema,
});

export const uploadPreviewSchema = z.object({
  itemId: z.string().trim().min(1, "itemId wajib diisi"),
  previewKeys: z
    .array(z.string().trim().min(3))
    .min(1, "Minimal 1 gambar preview wajib diunggah")
    .max(6, "Maksimal 6 gambar preview"),
  note: z.string().trim().max(300).optional(),
});

export const previewDecisionSchema = z
  .object({
    itemId: z.string().trim().min(1, "itemId wajib diisi"),
    decision: z.enum(["approve", "request_revision"]),
    feedback: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "request_revision" && (!data.feedback || data.feedback.length < 3)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Tuliskan catatan revisi minimal 3 karakter.",
        path: ["feedback"],
      });
    }
  });

export const creatorApplicationSchema = z.object({
  studioName: z.string().trim().min(2, "Nama studio/perajin wajib diisi").max(100),
  contactName: z.string().trim().min(2, "Nama kontak wajib diisi").max(80),
  email: z.string().trim().email("Email tidak valid").max(120),
  phone: z.string().trim().min(8, "No. WhatsApp minimal 8 digit").max(25),
  city: z.string().trim().min(2, "Kota asal wajib diisi").max(80),
  category: z.string().trim().min(2, "Kategori karya wajib dipilih").max(60),
  portfolioUrl: z.string().trim().max(250).optional(),
  bio: z.string().trim().min(15, "Ceritakan singkat karya Anda (min. 15 karakter)").max(800),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  phone: z.string().trim().min(8, "No. WhatsApp minimal 8 digit").max(25).nullable().optional(),
});

export const adminUpdateUserSchema = z.object({
  role: z.enum(["customer", "creator", "admin"]),
  creatorType: z.enum(["digital_creator", "artisan"]).nullable().optional(),
  isActive: z.boolean(),
});

export const adminReviewApplicationSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  creatorType: z.enum(["digital_creator", "artisan"]).default("artisan"),
});
