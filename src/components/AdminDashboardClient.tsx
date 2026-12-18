"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import {
  FINISHING_LABELS,
  formatDateId,
  formatRupiah,
  MATERIAL_LABELS,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  PREVIEW_STATUS_META,
  STYLE_LABELS,
} from "@/lib/format";
import { CATALOG_CATEGORIES } from "@/lib/pricing";
import type {
  AdminUserListDTO,
  CatalogModelDTO,
  CreatorApplicationDTO,
  CreatorType,
  MaterialOption,
  ModelMotif,
  OrderDTO,
  OrderStatus,
  PaymentStatus,
  PublicUserDTO,
  UserRole,
} from "@/lib/types";
import { ModelArtwork } from "./ModelArtwork";

interface AdminDashboardClientProps {
  adminUser: PublicUserDTO;
  initialOrders: OrderDTO[];
  initialModels: CatalogModelDTO[];
  initialUsers: AdminUserListDTO[];
  initialApplications: CreatorApplicationDTO[];
  dataSourceMode: "neon" | "local";
  storageDriver: "s3" | "local";
}

export function AdminDashboardClient({
  adminUser,
  initialOrders,
  initialModels,
  initialUsers,
  initialApplications,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "models" | "users">("orders");
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);
  const [models, setModels] = useState<CatalogModelDTO[]>(initialModels);
  const [usersList, setUsersList] = useState<AdminUserListDTO[]>(initialUsers);
  const [applications, setApplications] =
    useState<CreatorApplicationDTO[]>(initialApplications);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [reviewingAppId, setReviewingAppId] = useState<string | null>(null);
  const [userFeedback, setUserFeedback] = useState<string | null>(null);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrders[0]?.id ?? null
  );
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Order editor state
  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );
  const [editStatus, setEditStatus] = useState<OrderStatus>(
    selectedOrder?.status ?? "pending_payment"
  );
  const [editPayStatus, setEditPayStatus] = useState<PaymentStatus>(
    selectedOrder?.paymentStatus ?? "unpaid"
  );
  const [editResi, setEditResi] = useState(selectedOrder?.trackingNumber ?? "");
  const [editNote, setEditNote] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderFeedback, setOrderFeedback] = useState<string | null>(null);

  // Add model form state
  const [mTitle, setMTitle] = useState("");
  const [mCategory, setMCategory] = useState("Karakter");
  const [mBasePrice, setMBasePrice] = useState("150000");
  const [mHeight, setMHeight] = useState("12");
  const [mDays, setMDays] = useState("4");
  const [mWeight, setMWeight] = useState("220");
  const [mMaterial, setMMaterial] = useState<MaterialOption>("resin_hd");
  const [mMotif, setMMotif] = useState<ModelMotif>("figurine");
  const [mColor, setMColor] = useState("#C2593A");
  const [mDesc, setMDesc] = useState("");
  const [mFeatured, setMFeatured] = useState(true);
  const [mThumbKey, setMThumbKey] = useState<string | null>(null);
  const [mThumbPreview, setMThumbPreview] = useState<string | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [savingModel, setSavingModel] = useState(false);
  const [modelFeedback, setModelFeedback] = useState<string | null>(null);
  const [uploadingPreviewItemId, setUploadingPreviewItemId] = useState<string | null>(
    null
  );
  const [previewUploadMsg, setPreviewUploadMsg] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const stats = useMemo(() => {
    const active = orders.filter(
      (o) => !["completed", "cancelled"].includes(o.status)
    ).length;
    const needVerify = orders.filter(
      (o) => o.paymentStatus === "pending_verification"
    ).length;
    const printing = orders.filter((o) => o.status === "printing").length;
    const revenue = orders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return { active, needVerify, printing, revenue };
  }, [orders]);

  function selectOrder(order: OrderDTO) {
    setSelectedOrderId(order.id);
    setEditStatus(order.status);
    setEditPayStatus(order.paymentStatus);
    setEditResi(order.trackingNumber ?? "");
    setEditNote("");
    setOrderFeedback(null);
  }

  async function handleUpdateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingOrder(true);
    setOrderFeedback(null);

    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          paymentStatus: editPayStatus,
          trackingNumber: editResi.trim() || null,
          note: editNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan status.");

      setOrders((prev) =>
        prev.map((o) => (o.id === data.order.id ? data.order : o))
      );
      setEditNote("");
      setOrderFeedback("Status pesanan berhasil diperbarui.");
    } catch (err) {
      setOrderFeedback(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSavingOrder(false);
    }
  }

  async function handleThumbUpload(file: File | null) {
    if (!file) return;
    setUploadingThumb(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "model_thumbnail");
      const res = await fetch("/api/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload gambar gagal.");
      setMThumbKey(data.objectKey);
      setMThumbPreview(data.url);
    } catch (err) {
      setModelFeedback(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handleAddModel(e: React.FormEvent) {
    e.preventDefault();
    setSavingModel(true);
    setModelFeedback(null);
    try {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: mTitle,
          description: mDesc,
          category: mCategory,
          basePrice: Number(mBasePrice),
          defaultHeightCm: Number(mHeight),
          estimatedDays: Number(mDays),
          weightGrams: Number(mWeight),
          printMaterial: mMaterial,
          motif: mMotif,
          accentColor: mColor,
          thumbnailKey: mThumbKey,
          tags: [mCategory.toLowerCase(), "3d print"],
          isFeatured: mFeatured,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah model.");

      setModels((prev) => [data.model, ...prev]);
      setMTitle("");
      setMDesc("");
      setMThumbKey(null);
      setMThumbPreview(null);
      setModelFeedback(`Model "${data.model.title}" berhasil ditambahkan ke galeri.`);
    } catch (err) {
      setModelFeedback(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSavingModel(false);
    }
  }

  async function handleDeleteModel(id: string) {
    const res = await fetch(`/api/models/${id}`, { method: "DELETE" });
    if (res.ok) {
      setModels((prev) => prev.filter((m) => m.id !== id));
    }
  }

  async function handleUploadItemPreview(
    orderId: string,
    itemId: string,
    files: FileList | null
  ) {
    if (!files || files.length === 0) return;
    setUploadingPreviewItemId(itemId);
    setPreviewUploadMsg(null);
    try {
      const uploadedKeys: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("kind", "preview_render");
        const upRes = await fetch("/api/uploads", {
          method: "POST",
          body: formData,
        });
        const upData = await upRes.json();
        if (!upRes.ok) {
          throw new Error(upData.error || "Gagal mengunggah gambar preview.");
        }
        uploadedKeys.push(upData.objectKey);
      }

      const res = await fetch(`/api/admin/orders/${orderId}/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId,
          previewKeys: uploadedKeys,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan preview 3D.");
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === data.order.id ? data.order : o))
      );
      setEditStatus(data.order.status);
      setPreviewUploadMsg("Preview 3D terkirim ke pelanggan untuk persetujuan.");
    } catch (err) {
      setPreviewUploadMsg(
        err instanceof Error ? err.message : "Gagal mengunggah preview."
      );
    } finally {
      setUploadingPreviewItemId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleUpdateUserRole(
    userId: string,
    role: UserRole,
    creatorType: CreatorType | null,
    isActive: boolean
  ) {
    setUpdatingUserId(userId);
    setUserFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, creatorType, isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui pengguna.");
      setUsersList((prev) =>
        prev.map((u) => (u.id === data.user.id ? data.user : u))
      );
      setUserFeedback(`Akun ${data.user.name} berhasil diperbarui.`);
    } catch (err) {
      setUserFeedback(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setUpdatingUserId(null);
    }
  }

  async function handleReviewApplication(
    appId: string,
    status: "approved" | "rejected",
    creatorType: CreatorType = "artisan"
  ) {
    setReviewingAppId(appId);
    setUserFeedback(null);
    try {
      const res = await fetch(`/api/admin/creator-applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, creatorType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses pengajuan.");
      setApplications((prev) =>
        prev.map((a) => (a.id === data.application.id ? data.application : a))
      );
      if (data.promotedUser) {
        const usersRes = await fetch("/api/admin/users");
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          setUsersList(usersData.users ?? []);
        }
      }
      setUserFeedback(
        status === "approved"
          ? `Pengajuan "${data.application.studioName}" disetujui.`
          : `Pengajuan "${data.application.studioName}" ditolak.`
      );
    } catch (err) {
      setUserFeedback(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setReviewingAppId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Dashboard Studio
          </p>
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Halo, {adminUser.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Kelola pesanan masuk, preview 3D pelanggan, dan katalog karya studio.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-sand transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-line bg-surface p-5">
          <p className="text-xs text-muted">Pesanan Aktif</p>
          <p className="mt-1 font-display text-3xl font-semibold text-ink">{stats.active}</p>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-5">
          <p className="text-xs text-muted">Perlu Verifikasi Bayar</p>
          <p className="mt-1 font-display text-3xl font-semibold text-accent">
            {stats.needVerify}
          </p>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-5">
          <p className="text-xs text-muted">Sedang Dicetak</p>
          <p className="mt-1 font-display text-3xl font-semibold text-indigo-700">
            {stats.printing}
          </p>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-5">
          <p className="text-xs text-muted">Omzet Terbayar</p>
          <p className="mt-1 font-display text-2xl font-semibold text-sage sm:text-3xl">
            {formatRupiah(stats.revenue)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap rounded-full border border-line bg-sand p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
            tab === "orders" ? "bg-surface text-ink shadow-sm" : "text-muted"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Pesanan Masuk ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("models")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
            tab === "models" ? "bg-surface text-ink shadow-sm" : "text-muted"
          }`}
        >
          <Box className="h-4 w-4" />
          Galeri Model ({models.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("users")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
            tab === "users" ? "bg-surface text-ink shadow-sm" : "text-muted"
          }`}
        >
          <Users className="h-4 w-4" />
          Pengguna &amp; Kreator ({usersList.length})
        </button>
      </div>

      {tab === "orders" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Orders List */}
          <div className="lg:col-span-5 space-y-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-medium text-ink"
            >
              <option value="all">Semua Status</option>
              {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>

            <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {filteredOrders.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
                  Belum ada pesanan pada filter ini.
                </p>
              ) : (
                filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  const active = selectedOrderId === order.id;
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => selectOrder(order)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? "border-accent bg-surface ring-1 ring-accent pedestal-shadow"
                          : "border-line bg-surface hover:border-ink/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-ink">
                          {order.orderCode}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.colorClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-ink">
                        {order.customerName}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-xs text-muted">
                        <span>{order.items.length} item</span>
                        <span className="font-semibold text-ink">
                          {formatRupiah(order.totalAmount)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Order Detail & Editor */}
          <div className="lg:col-span-7">
            {selectedOrder ? (
              <div className="rounded-3xl border border-line bg-surface p-6 space-y-6 pedestal-shadow">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <p className="font-mono text-lg font-bold text-ink">
                      {selectedOrder.orderCode}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDateId(selectedOrder.createdAt)} • {selectedOrder.customerEmail} •{" "}
                      {selectedOrder.customerPhone}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      PAYMENT_STATUS_META[selectedOrder.paymentStatus].colorClass
                    }`}
                  >
                    {PAYMENT_STATUS_META[selectedOrder.paymentStatus].label}
                  </span>
                </div>

                {/* Items & Uploaded Photos */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-ink">Item Pesanan &amp; Foto</h3>
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-line bg-canvas p-4 space-y-2 text-sm"
                    >
                      <div className="flex justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                            {item.itemType === "custom_photo"
                              ? "Custom Foto"
                              : "Model Galeri"}
                          </span>
                          <p className="font-bold text-ink">
                            {item.title} × {item.quantity}
                          </p>
                          <p className="text-xs text-muted">
                            {item.figurineStyle ? `${STYLE_LABELS[item.figurineStyle]} • ` : ""}
                            {item.sizeOption} • {MATERIAL_LABELS[item.materialOption]} •{" "}
                            {FINISHING_LABELS[item.finishingOption]}
                          </p>
                        </div>
                        <span className="font-bold text-ink">
                          {formatRupiah(item.lineTotal)}
                        </span>
                      </div>
                      {item.customNotes && (
                        <p className="text-xs text-muted">Catatan: {item.customNotes}</p>
                      )}
                      {item.photoUrls.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {item.photoUrls.map((url, idx) => (
                            <a
                              key={url}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="group relative h-20 w-20 overflow-hidden rounded-xl border border-line"
                            >
                              <img
                                src={url}
                                alt={`Foto pelanggan ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                              <span className="absolute bottom-1 right-1 rounded bg-ink/80 p-0.5 text-white opacity-0 group-hover:opacity-100">
                                <ExternalLink className="h-3 w-3" />
                              </span>
                            </a>
                          ))}
                        </div>
                      )}

                      {/* Preview 3D Studio & Status Persetujuan */}
                      <div className="mt-3 border-t border-line/70 pt-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-ink">
                              Approval Preview 3D:
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                PREVIEW_STATUS_META[item.previewStatus].colorClass
                              }`}
                            >
                              {PREVIEW_STATUS_META[item.previewStatus].label}
                            </span>
                          </div>

                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sand transition-colors">
                            {uploadingPreviewItemId === item.id ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Mengunggah...
                              </>
                            ) : (
                              <>
                                <Upload className="h-3.5 w-3.5 text-accent" />
                                {item.previewUrls.length > 0
                                  ? "Ganti Preview 3D"
                                  : "Upload Preview 3D"}
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              className="hidden"
                              onChange={(e) =>
                                void handleUploadItemPreview(
                                  selectedOrder.id,
                                  item.id,
                                  e.target.files
                                )
                              }
                            />
                          </label>
                        </div>

                        {item.previewUrls.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {item.previewUrls.map((url, idx) => (
                              <a
                                key={url}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="group relative h-16 w-16 overflow-hidden rounded-xl border border-accent/40 bg-surface"
                              >
                                <img
                                  src={url}
                                  alt={`Preview 3D ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                                <span className="absolute bottom-1 right-1 rounded bg-ink/80 p-0.5 text-white opacity-0 group-hover:opacity-100">
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </span>
                              </a>
                            ))}
                          </div>
                        )}

                        {item.previewStatus === "revision_requested" &&
                          item.previewFeedback && (
                            <p className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-900">
                              <strong>Catatan Revisi Pelanggan:</strong>{" "}
                              {item.previewFeedback}
                            </p>
                          )}
                      </div>
                    </div>
                  ))}
                  {previewUploadMsg && (
                    <p className="text-xs font-semibold text-sage">
                      {previewUploadMsg}
                    </p>
                  )}
                </div>

                {/* Payment Proof */}
                {selectedOrder.paymentProofUrl && (
                  <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-xs font-bold text-amber-900">
                      Bukti Pembayaran Pelanggan
                    </p>
                    <a
                      href={selectedOrder.paymentProofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent underline"
                    >
                      Buka gambar bukti bayar <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    {selectedOrder.paymentReference && (
                      <p className="text-xs text-amber-900">
                        Ref: {selectedOrder.paymentReference}
                      </p>
                    )}
                  </div>
                )}

                {/* Address */}
                <div className="rounded-2xl bg-canvas p-4 text-xs text-muted space-y-1">
                  <p className="font-bold text-ink">Alamat Pengiriman:</p>
                  <p>
                    {selectedOrder.shippingAddress.recipientName} (
                    {selectedOrder.shippingAddress.phone})
                  </p>
                  <p>
                    {selectedOrder.shippingAddress.streetAddress},{" "}
                    {selectedOrder.shippingAddress.district},{" "}
                    {selectedOrder.shippingAddress.city},{" "}
                    {selectedOrder.shippingAddress.province}{" "}
                    {selectedOrder.shippingAddress.postalCode}
                  </p>
                </div>

                {/* Status Form */}
                <form
                  onSubmit={handleUpdateOrder}
                  className="space-y-4 border-t border-line pt-5"
                >
                  <h3 className="text-sm font-bold text-ink">
                    Perbarui Status &amp; Resi
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted">
                        Status Produksi
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                        className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink"
                      >
                        {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-muted">
                        Status Pembayaran
                      </label>
                      <select
                        value={editPayStatus}
                        onChange={(e) => setEditPayStatus(e.target.value as PaymentStatus)}
                        className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink"
                      >
                        {Object.entries(PAYMENT_STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted">
                      Nomor Resi ({selectedOrder.shippingCourier})
                    </label>
                    <input
                      value={editResi}
                      onChange={(e) => setEditResi(e.target.value)}
                      placeholder="Contoh: JP1234567890"
                      className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted">
                      Catatan Update (ditampilkan di timeline pelanggan)
                    </label>
                    <input
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Contoh: Model 3D sudah dicetak dan masuk tahap cat."
                      className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm"
                    />
                  </div>

                  {orderFeedback && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage">
                      <CheckCircle2 className="h-4 w-4" />
                      {orderFeedback}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={savingOrder}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
                  >
                    {savingOrder && <Loader2 className="h-4 w-4 animate-spin" />}
                    Simpan Perubahan
                  </button>
                </form>
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-line bg-surface p-12 text-center text-sm text-muted">
                Pilih salah satu pesanan untuk melihat detail &amp; memperbarui status.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Add Model Form */}
          <form
            onSubmit={handleAddModel}
            className="lg:col-span-5 rounded-3xl border border-line bg-surface p-6 space-y-4 h-fit pedestal-shadow"
          >
            <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-2">
              <Plus className="h-5 w-5 text-accent" />
              Tambah Model Galeri
            </h2>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">Nama Model *</label>
              <input
                required
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                placeholder="Contoh: Miniatur Candi Borobudur"
                className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Kategori</label>
                <select
                  value={mCategory}
                  onChange={(e) => setMCategory(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
                >
                  {CATALOG_CATEGORIES.filter((c) => c !== "Semua").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Harga Dasar (Rp)</label>
                <input
                  required
                  type="number"
                  min={10000}
                  value={mBasePrice}
                  onChange={(e) => setMBasePrice(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted">Tinggi (cm)</label>
                <input
                  type="number"
                  value={mHeight}
                  onChange={(e) => setMHeight(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-2.5 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted">Est. Hari</label>
                <input
                  type="number"
                  value={mDays}
                  onChange={(e) => setMDays(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-2.5 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted">Berat (g)</label>
                <input
                  type="number"
                  value={mWeight}
                  onChange={(e) => setMWeight(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-2.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Material Default</label>
                <select
                  value={mMaterial}
                  onChange={(e) => setMMaterial(e.target.value as MaterialOption)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
                >
                  <option value="pla_plus">PLA+</option>
                  <option value="resin_hd">Resin HD 8K</option>
                  <option value="resin_tough">Resin Tough</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink">Ilustrasi Fallback</label>
                <select
                  value={mMotif}
                  onChange={(e) => setMMotif(e.target.value as ModelMotif)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
                >
                  <option value="figurine">Figurine</option>
                  <option value="chibi">Chibi</option>
                  <option value="dragon">Dragon</option>
                  <option value="mecha">Mecha</option>
                  <option value="bust">Bust</option>
                  <option value="vase">Vase</option>
                  <option value="lamp">Lamp</option>
                  <option value="keychain">Keychain</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">Deskripsi *</label>
              <textarea
                required
                rows={3}
                value={mDesc}
                onChange={(e) => setMDesc(e.target.value)}
                placeholder="Jelaskan detail ukuran, karakter, dan kecocokan hadiah..."
                className="w-full rounded-xl border border-line bg-canvas p-3 text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-sand">
                {uploadingThumb ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {mThumbPreview ? "Ganti Foto Model" : "Upload Foto Model"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => void handleThumbUpload(e.target.files?.[0] ?? null)}
                />
              </label>
              <input
                type="color"
                value={mColor}
                onChange={(e) => setMColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-line"
                title="Warna aksen"
              />
              <label className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={mFeatured}
                  onChange={(e) => setMFeatured(e.target.checked)}
                />
                Tampilkan di Home
              </label>
            </div>

            {mThumbPreview && (
              <div className="h-28 w-28 overflow-hidden rounded-2xl border border-line">
                <img
                  src={mThumbPreview}
                  alt="Preview thumbnail"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {modelFeedback && (
              <p className="text-xs font-semibold text-sage">{modelFeedback}</p>
            )}

            <button
              type="submit"
              disabled={savingModel}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
            >
              {savingModel && <Loader2 className="h-4 w-4 animate-spin" />}
              Tambahkan ke Galeri
            </button>
          </form>

          {/* Existing Models */}
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2 h-fit">
            {models.map((m) => (
              <div
                key={m.id}
                className="overflow-hidden rounded-3xl border border-line bg-surface flex flex-col"
              >
                <div className="aspect-[4/3] border-b border-line">
                  <ModelArtwork
                    motif={m.motif}
                    accentColor={m.accentColor}
                    thumbnailUrl={m.thumbnailUrl}
                    alt={m.title}
                  />
                </div>
                <div className="p-4 flex flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                        {m.category}
                      </p>
                      <h3 className="text-sm font-bold text-ink">{m.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteModel(m.id)}
                      className="rounded-full p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      title="Hapus model"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-auto text-sm font-bold text-ink">
                    {formatRupiah(m.basePrice)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-8">
          {userFeedback && (
            <p className="rounded-2xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm font-semibold text-sage">
              {userFeedback}
            </p>
          )}

          {/* Creator / Artisan Applications */}
          <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 pedestal-shadow">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Pengajuan Kreator &amp; Perajin ({applications.length})
                </h2>
                <p className="text-xs text-muted">
                  Setujui sebagai Kreator Digital (3D/Desain) atau Perajin DIY (Kriya fisik).
                  Akun pelanggan dengan email yang sama akan otomatis di-upgrade.
                </p>
              </div>
            </div>

            {applications.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
                Belum ada pengajuan kreator atau perajin baru.
              </p>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-line bg-canvas p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-ink">{app.studioName}</span>
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                          {app.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            app.status === "approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : app.status === "rejected"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {app.status === "approved"
                            ? "Disetujui"
                            : app.status === "rejected"
                              ? "Ditolak"
                              : "Menunggu Review"}
                        </span>
                      </div>
                      <p className="text-xs text-muted">
                        {app.contactName} • {app.email} • {app.phone} • {app.city}
                      </p>
                      <p className="text-xs text-ink/80">{app.bio}</p>
                    </div>

                    {app.status === "pending" && (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={reviewingAppId === app.id}
                          onClick={() =>
                            void handleReviewApplication(app.id, "approved", "digital_creator")
                          }
                          className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-surface hover:opacity-90 disabled:opacity-60"
                        >
                          Setujui Kreator 3D
                        </button>
                        <button
                          type="button"
                          disabled={reviewingAppId === app.id}
                          onClick={() =>
                            void handleReviewApplication(app.id, "approved", "artisan")
                          }
                          className="rounded-full bg-sage px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                        >
                          Setujui Perajin DIY
                        </button>
                        <button
                          type="button"
                          disabled={reviewingAppId === app.id}
                          onClick={() =>
                            void handleReviewApplication(app.id, "rejected")
                          }
                          className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Users Table */}
          <section className="rounded-3xl border border-line bg-surface p-6 space-y-4 pedestal-shadow">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Daftar Pengguna Terdaftar ({usersList.length})
            </h2>

            <div className="divide-y divide-line">
              {usersList.map((u) => {
                const isSelf = u.id === adminUser.id;
                return (
                  <div
                    key={u.id}
                    className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-ink">{u.name}</span>
                        {!u.isActive && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                            Nonaktif
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted">
                        {u.email} {u.phone ? `• ${u.phone}` : ""} • Gabung{" "}
                        {formatDateId(u.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        disabled={isSelf || updatingUserId === u.id}
                        value={
                          u.role === "creator"
                            ? `creator:${u.creatorType ?? "artisan"}`
                            : u.role
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === "creator:digital_creator") {
                            void handleUpdateUserRole(
                              u.id,
                              "creator",
                              "digital_creator",
                              u.isActive
                            );
                          } else if (val === "creator:artisan") {
                            void handleUpdateUserRole(
                              u.id,
                              "creator",
                              "artisan",
                              u.isActive
                            );
                          } else {
                            void handleUpdateUserRole(
                              u.id,
                              val as UserRole,
                              null,
                              u.isActive
                            );
                          }
                        }}
                        className="rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-60"
                      >
                        <option value="customer">Pelanggan</option>
                        <option value="creator:digital_creator">
                          Kreator Digital (3D/Desain)
                        </option>
                        <option value="creator:artisan">Perajin (Kriya/DIY)</option>
                        <option value="admin">Admin Studio</option>
                      </select>

                      {!isSelf && (
                        <button
                          type="button"
                          disabled={updatingUserId === u.id}
                          onClick={() =>
                            void handleUpdateUserRole(
                              u.id,
                              u.role,
                              u.creatorType,
                              !u.isActive
                            )
                          }
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            u.isActive
                              ? "border-line bg-canvas text-rose-600 hover:bg-rose-50"
                              : "border-sage/30 bg-sage/10 text-sage"
                          }`}
                        >
                          {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
