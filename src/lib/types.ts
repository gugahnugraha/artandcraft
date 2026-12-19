export type UserRole = "customer" | "creator" | "admin";
export type CreatorType = "digital_creator" | "artisan";

export type OrderStatus =
  | "pending_payment"
  | "payment_verification"
  | "modeling"
  | "printing"
  | "finishing"
  | "shipped"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "unpaid"
  | "pending_verification"
  | "paid"
  | "failed"
  | "refunded";

export type OrderItemType = "catalog_model" | "custom_photo";

export type SizeOption = "10cm" | "15cm" | "20cm";
export type MaterialOption = "pla_plus" | "resin_hd" | "resin_tough";
export type FinishingOption = "raw" | "primer" | "painted";
export type FigurineStyle = "chibi" | "stylized" | "realistic" | "bust";
export type ShippingMethod = "regular" | "express" | "instant_jabodetabek";
export type PaymentMethod = "bank_transfer" | "qris" | "midtrans";
export type AssetKind =
  | "custom_photo"
  | "model_thumbnail"
  | "payment_proof"
  | "preview_render";

export type PreviewStatus =
  | "none"
  | "pending_approval"
  | "approved"
  | "revision_requested";

export type ModelMotif =
  | "figurine"
  | "chibi"
  | "bust"
  | "mecha"
  | "vase"
  | "lamp"
  | "dragon"
  | "keychain";

export interface CatalogModelDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  basePrice: number;
  defaultHeightCm: number;
  estimatedDays: number;
  weightGrams: number;
  printMaterial: MaterialOption;
  thumbnailKey: string | null;
  thumbnailUrl: string | null;
  modelFileKey: string | null;
  accentColor: string;
  motif: ModelMotif;
  tags: string[];
  creatorId: string | null;
  creatorName: string;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddress {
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

export interface OrderItemDTO {
  id: string;
  itemType: OrderItemType;
  modelId: string | null;
  title: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  weightGrams: number;
  sizeOption: SizeOption;
  materialOption: MaterialOption;
  finishingOption: FinishingOption;
  figurineStyle: FigurineStyle | null;
  photoKeys: string[];
  photoUrls: string[];
  previewKeys: string[];
  previewUrls: string[];
  previewStatus: PreviewStatus;
  previewFeedback: string | null;
  previewUpdatedAt: string | null;
  customNotes: string | null;
}

export interface OrderStatusHistoryDTO {
  id: number;
  status: OrderStatus;
  note: string;
  actorName: string;
  createdAt: string;
}

export interface OrderDTO {
  id: string;
  orderCode: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethod;
  shippingCourier: string;
  trackingNumber: string | null;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  totalWeightGrams: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProofKey: string | null;
  paymentProofUrl: string | null;
  paymentReference: string | null;
  status: OrderStatus;
  customerNotes: string | null;
  adminNotes: string | null;
  paidAt: string | null;
  shippedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDTO[];
  history: OrderStatusHistoryDTO[];
}

export interface CartItem {
  localId: string;
  itemType: OrderItemType;
  modelId?: string;
  modelSlug?: string;
  title: string;
  accentColor: string;
  motif?: ModelMotif;
  thumbnailUrl?: string | null;
  quantity: number;
  unitPrice: number; // Preview only — server always recalculates!
  basePrice?: number;
  weightGrams: number;
  sizeOption: SizeOption;
  materialOption: MaterialOption;
  finishingOption: FinishingOption;
  figurineStyle?: FigurineStyle;
  photoKeys: string[];
  photoPreviews: string[];
  customNotes?: string;
}

export interface PublicUserDTO {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  creatorType: CreatorType | null;
  isActive: boolean;
}

export interface AdminUserListDTO extends PublicUserDTO {
  createdAt: string;
}

export interface CreatorApplicationDTO {
  id: string;
  studioName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  category: string;
  portfolioUrl: string | null;
  bio: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface PaymentInstructions {
  provider: "manual" | "midtrans";
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  whatsappAdmin: string;
}
