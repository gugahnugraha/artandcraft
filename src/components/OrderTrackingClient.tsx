"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Eye,
  Loader2,
  MessageSquareWarning,
  Package,
  Upload,
} from "lucide-react";
import {
  FINISHING_LABELS,
  formatDateId,
  formatRupiah,
  MATERIAL_LABELS,
  ORDER_STATUS_META,
  ORDER_TIMELINE_STEPS,
  PAYMENT_STATUS_META,
  PREVIEW_STATUS_META,
  STYLE_LABELS,
} from "@/lib/format";
import type { OrderDTO, PaymentInstructions } from "@/lib/types";

export function OrderTrackingClient({
  initialOrder,
  paymentInstructions,
}: {
  initialOrder: OrderDTO;
  paymentInstructions: PaymentInstructions;
}) {
  const [order, setOrder] = useState<OrderDTO>(initialOrder);
  const [reference, setReference] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [revisionItemId, setRevisionItemId] = useState<string | null>(null);
  const [revisionText, setRevisionText] = useState("");
  const [submittingDecisionId, setSubmittingDecisionId] = useState<string | null>(
    null
  );
  const [decisionErr, setDecisionErr] = useState<string | null>(null);

  async function handlePreviewDecision(
    itemId: string,
    decision: "approve" | "request_revision"
  ) {
    setSubmittingDecisionId(itemId);
    setDecisionErr(null);
    try {
      const res = await fetch(
        `/api/orders/${order.orderCode}/preview-decision`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemId,
            decision,
            feedback:
              decision === "request_revision" ? revisionText.trim() : undefined,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan keputusan preview.");
      }
      setOrder(data.order);
      setRevisionItemId(null);
      setRevisionText("");
    } catch (err) {
      setDecisionErr(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setSubmittingDecisionId(null);
    }
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
  const activeStep = statusMeta.stepIndex;

  async function copyAccount() {
    await navigator.clipboard.writeText(paymentInstructions.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleProofUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setUploadErr(null);
    setUploadMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "payment_proof");

      const upRes = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const upData = await upRes.json();
      if (!upRes.ok) {
        throw new Error(upData.error || "Gagal mengunggah bukti bayar.");
      }

      const proofRes = await fetch(`/api/orders/${order.orderCode}/payment-proof`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentProofKey: upData.objectKey,
          paymentReference: reference.trim() || undefined,
        }),
      });
      const proofData = await proofRes.json();
      if (!proofRes.ok) {
        throw new Error(proofData.error || "Gagal menyimpan bukti pembayaran.");
      }

      setOrder(proofData.order);
      setUploadMsg("Bukti pembayaran terkirim! Admin segera memverifikasi.");
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Pelacakan
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between pedestal-shadow">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Kode Pesanan
          </p>
          <h1 className="mt-1 font-mono text-2xl font-bold text-ink sm:text-3xl">
            {order.orderCode}
          </h1>
          <p className="mt-1 text-xs text-muted">
            Dibuat {formatDateId(order.createdAt)} • Penerima: {order.customerName}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${statusMeta.colorClass}`}
          >
            {statusMeta.label}
          </span>
          <span
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${payMeta.colorClass}`}
          >
            {payMeta.label}
          </span>
        </div>
      </div>

      {/* Timeline */}
      {order.status !== "cancelled" && (
        <section className="rounded-3xl border border-line bg-surface p-6 pedestal-shadow">
          <h2 className="font-display text-xl font-semibold text-ink mb-5">
            Progres Pengerjaan
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {ORDER_TIMELINE_STEPS.map((step, idx) => {
              const done = activeStep >= idx;
              const current = activeStep === idx;
              return (
                <div
                  key={step}
                  className={`rounded-2xl border p-3 text-center transition-all ${
                    current
                      ? "border-accent bg-accent/10"
                      : done
                        ? "border-sage/30 bg-sage/10"
                        : "border-line bg-canvas opacity-60"
                  }`}
                >
                  <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-surface text-xs font-bold text-ink border border-line">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-sage" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <p className="text-[11px] font-semibold leading-tight text-ink">
                    {ORDER_STATUS_META[step].label}
                  </p>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-muted">{statusMeta.description}</p>
          {order.trackingNumber && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
              <Package className="h-4 w-4" />
              <span>
                Nomor Resi ({order.shippingCourier}):{" "}
                <strong className="font-mono">{order.trackingNumber}</strong>
              </span>
            </div>
          )}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Payment box */}
        <div className="lg:col-span-5 space-y-6">
          {order.paymentStatus !== "paid" && order.status !== "cancelled" && (
            <section className="rounded-3xl border border-accent/30 bg-surface p-6 space-y-4 pedestal-shadow">
              <h2 className="font-display text-xl font-semibold text-ink">
                Instruksi Pembayaran
              </h2>
              <div className="rounded-2xl bg-sand p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Total Tagihan</span>
                  <span className="text-lg font-bold text-accent">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
                <div className="border-t border-line pt-2 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted">{paymentInstructions.bankName}</p>
                    <p className="font-mono text-base font-bold text-ink">
                      {paymentInstructions.accountNumber}
                    </p>
                    <p className="text-xs text-muted">
                      a.n. {paymentInstructions.accountHolder}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyAccount}
                    className="inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink border border-line hover:bg-canvas"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? "Disalin!" : "Salin"}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-ink">
                  Nama Pengirim / Ref (Opsional)
                </label>
                <input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Contoh: Transfer a.n. Budi"
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm focus:border-accent focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark transition-colors">
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mengunggah...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload Bukti Pembayaran
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => void handleProofUpload(e.target.files?.[0] ?? null)}
                />
              </label>

              {uploadMsg && (
                <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-200">
                  {uploadMsg}
                </p>
              )}
              {uploadErr && (
                <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
                  {uploadErr}
                </p>
              )}
            </section>
          )}

          {/* Shipping summary */}
          <section className="rounded-3xl border border-line bg-surface p-6 space-y-3 text-sm">
            <h2 className="font-display text-xl font-semibold text-ink">
              Alamat Pengiriman
            </h2>
            <p className="font-semibold text-ink">{order.shippingAddress.recipientName}</p>
            <p className="text-muted">{order.shippingAddress.phone}</p>
            <p className="text-muted leading-relaxed">
              {order.shippingAddress.streetAddress}, {order.shippingAddress.district},{" "}
              {order.shippingAddress.city}, {order.shippingAddress.province}{" "}
              {order.shippingAddress.postalCode}
            </p>
            <div className="border-t border-line pt-3 text-xs text-muted">
              Kurir: <strong className="text-ink">{order.shippingCourier}</strong>
            </div>
          </section>
        </div>

        {/* Items & History */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              Item Cetak ({order.items.length})
            </h2>
            <div className="divide-y divide-line">
              {order.items.map((item) => (
                <div key={item.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                        {item.itemType === "custom_photo"
                          ? "Custom dari Foto"
                          : "Model Galeri"}
                      </span>
                      <p className="text-sm font-bold text-ink">
                        {item.title} × {item.quantity}
                      </p>
                      <p className="text-xs text-muted">
                        {item.figurineStyle ? `${STYLE_LABELS[item.figurineStyle]} • ` : ""}
                        {item.sizeOption} • {MATERIAL_LABELS[item.materialOption]} •{" "}
                        {FINISHING_LABELS[item.finishingOption]}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-ink">
                      {formatRupiah(item.lineTotal)}
                    </span>
                  </div>
                  {item.customNotes && (
                    <p className="rounded-xl bg-canvas px-3 py-2 text-xs text-muted">
                      Catatan: {item.customNotes}
                    </p>
                  )}
                  {item.photoUrls.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.photoUrls.map((url, idx) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="h-16 w-16 overflow-hidden rounded-xl border border-line bg-sand"
                        >
                          <img
                            src={url}
                            alt={`Referensi ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  )}

                  {item.previewUrls.length > 0 && (
                    <div className="mt-3 rounded-2xl border border-accent/30 bg-canvas p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                          <Eye className="h-4 w-4 text-accent" />
                          Preview Model 3D dari Studio
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            PREVIEW_STATUS_META[item.previewStatus].colorClass
                          }`}
                        >
                          {PREVIEW_STATUS_META[item.previewStatus].label}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        {item.previewUrls.map((url, idx) => (
                          <a
                            key={url}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="h-24 w-24 overflow-hidden rounded-xl border border-line bg-surface hover:border-accent transition-colors"
                            title="Klik untuk perbesar"
                          >
                            <img
                              src={url}
                              alt={`Preview 3D ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                          </a>
                        ))}
                      </div>

                      {item.previewStatus === "pending_approval" && (
                        <div className="space-y-2.5 pt-1">
                          <p className="text-xs text-muted">
                            Periksa hasil modeling 3D di atas. Jika sudah sesuai, klik{" "}
                            <strong>Setujui &amp; Lanjut Cetak</strong> agar segera
                            kami proses ke printer 3D.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={submittingDecisionId === item.id}
                              onClick={() =>
                                void handlePreviewDecision(item.id, "approve")
                              }
                              className="inline-flex items-center gap-1.5 rounded-full bg-sage px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
                            >
                              {submittingDecisionId === item.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              Setujui &amp; Lanjut Cetak
                            </button>
                            <button
                              type="button"
                              disabled={submittingDecisionId === item.id}
                              onClick={() => {
                                setRevisionItemId(
                                  revisionItemId === item.id ? null : item.id
                                );
                                setDecisionErr(null);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-sand transition-colors"
                            >
                              <MessageSquareWarning className="h-3.5 w-3.5 text-accent" />
                              Minta Revisi
                            </button>
                          </div>

                          {revisionItemId === item.id && (
                            <div className="space-y-2 pt-1">
                              <textarea
                                rows={2}
                                value={revisionText}
                                onChange={(e) => setRevisionText(e.target.value)}
                                placeholder="Tuliskan bagian yang perlu direvisi (misal: rambut dibuat lebih pendek, senyum lebih tipis...)"
                                className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs text-ink focus:border-accent focus:outline-none"
                              />
                              <button
                                type="button"
                                disabled={submittingDecisionId === item.id}
                                onClick={() =>
                                  void handlePreviewDecision(
                                    item.id,
                                    "request_revision"
                                  )
                                }
                                className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-dark disabled:opacity-60"
                              >
                                Kirim Permintaan Revisi
                              </button>
                            </div>
                          )}

                          {decisionErr && (
                            <p className="text-xs text-rose-600">{decisionErr}</p>
                          )}
                        </div>
                      )}

                      {item.previewStatus === "revision_requested" &&
                        item.previewFeedback && (
                          <p className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-900">
                            <strong>Revisi yang Anda minta:</strong>{" "}
                            {item.previewFeedback}
                          </p>
                        )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-line pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatRupiah(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Ongkos kirim</span>
                <span>{formatRupiah(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-ink">
                <span>Total</span>
                <span>{formatRupiah(order.totalAmount)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-surface p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              Riwayat Aktivitas
            </h2>
            <ol className="space-y-3 border-l-2 border-sand pl-4">
              {order.history.map((h) => (
                <li key={h.id} className="relative text-sm">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" />
                  <p className="font-semibold text-ink">
                    {ORDER_STATUS_META[h.status]?.label ?? h.status}
                  </p>
                  <p className="text-xs text-muted">{h.note}</p>
                  <p className="text-[11px] text-muted/80 mt-0.5">
                    {formatDateId(h.createdAt)} • {h.actorName}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
