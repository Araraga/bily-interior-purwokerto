"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  FileCode2,
  Layers,
  MessageCircle,
  MessageSquarePlus,
  Ruler,
  User,
} from "lucide-react";

const CadModelViewer = dynamic(() => import("./CadModelViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] items-center justify-center rounded-3xl border border-[#1C1A17]/10 bg-[#F3EFE8] text-sm text-[#635D55]">
      Menyiapkan ruang 3D...
    </div>
  ),
});

interface OrderData {
  id: number;
  orderCode: string;
  projectTitle: string;
  clientName: string;
  roomType: string;
  status: string;
  progress: number;
  modelFileUrl: string;
  modelFileName: string;
  modelFormat: string;
  modelFileSize: number;
  dimensionsText: string;
  materialsText: string;
  designerNotes: string;
  estimatedCompletion: string;
  clientApprovalStatus: string;
  clientFeedback: string;
  clientFeedbackAt: string | null;
  updatedAt: string;
}

const STEPS = ["Desain 3D", "Revisi", "Produksi", "Instalasi", "Selesai"];

function formatBytes(bytes: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function OrderPreviewClient({
  order: initialOrder,
  whatsapp,
  companyName,
}: {
  order: OrderData;
  whatsapp: string;
  companyName: string;
}) {
  const [order, setOrder] = useState(initialOrder);
  const [approvalChoice, setApprovalChoice] = useState<"Disetujui" | "Minta Revisi">(
    order.clientApprovalStatus === "Minta Revisi" ? "Minta Revisi" : "Disetujui"
  );
  const [feedback, setFeedback] = useState(order.clientFeedback || "");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedbackNotice(null);

    try {
      const res = await fetch(
        `/api/public/preview/${encodeURIComponent(order.orderCode)}/feedback`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            approvalStatus: approvalChoice,
            feedback,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedbackNotice({
          type: "error",
          text: data.error || "Gagal mengirim tanggapan.",
        });
      } else {
        setOrder((prev) => ({
          ...prev,
          clientApprovalStatus: data.clientApprovalStatus,
          clientFeedback: data.clientFeedback,
          clientFeedbackAt: data.clientFeedbackAt,
          status: data.status,
        }));
        setFeedbackNotice({
          type: "success",
          text:
            approvalChoice === "Disetujui"
              ? "Terima kasih! Persetujuan desain Anda sudah tercatat di sistem kami."
              : "Catatan revisi terkirim. Tim desainer Bily Interior akan segera menindaklanjuti.",
        });
      }
    } catch {
      setFeedbackNotice({
        type: "error",
        text: "Terjadi gangguan koneksi. Silakan coba lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = `https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `Halo ${companyName}, saya ingin berdiskusi mengenai proyek kode order ${order.orderCode} (${order.projectTitle}).`
  )}`;

  const activeStepIdx = Math.max(0, STEPS.indexOf(order.status));

  return (
    <main className="min-h-screen bg-[#F8F6F1] pb-16 text-[#1C1A17]">
      {/* Top Bar */}
      <header className="border-b border-[#1C1A17]/8 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1A17]/15 text-[#1C1A17] hover:bg-[#F2EFE8]"
              title="Ganti Kode Order"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#1C1A17] px-3 py-0.5 font-mono text-xs font-semibold text-[#D4B08C]">
                  {order.orderCode}
                </span>
                <span className="rounded-full bg-[#F2EFE8] px-2.5 py-0.5 text-xs font-medium text-[#57514A]">
                  {order.roomType}
                </span>
              </div>
              <h1 className="mt-1 text-base font-semibold sm:text-lg">
                {order.projectTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={order.modelFileUrl}
              download={order.modelFileName}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1C1A17]/15 bg-white px-4 py-2 text-xs font-medium text-[#1C1A17] hover:border-[#8B6642]"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh {order.modelFormat.toUpperCase()}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1A17] px-4 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat Desainer
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto mt-6 max-w-7xl px-5 sm:px-8">
        {/* Progress Stepper */}
        <div className="rounded-3xl border border-[#1C1A17]/8 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-[#635D55]">Tahap Pengerjaan Saat Ini</p>
              <p className="text-sm font-semibold text-[#1C1A17]">
                {order.status} · {order.progress}% selesai
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                order.clientApprovalStatus === "Disetujui"
                  ? "bg-[#2C3A32]/12 text-[#2C3A32]"
                  : order.clientApprovalStatus === "Minta Revisi"
                  ? "bg-amber-100 text-amber-900"
                  : "bg-[#F2EFE8] text-[#57514A]"
              }`}
            >
              Status Review: {order.clientApprovalStatus}
            </span>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]">
            <div
              className="h-full rounded-full bg-[#8B6642] transition-all"
              style={{ width: `${Math.min(100, Math.max(0, order.progress))}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2 text-center text-[11px]">
            {STEPS.map((s, idx) => (
              <div
                key={s}
                className={`rounded-lg py-1 font-medium ${
                  idx <= activeStepIdx
                    ? "bg-[#F2EFE8] text-[#1C1A17]"
                    : "text-[#9A938A]"
                }`}
              >
                {s}
              </div>
            ))}
          </div>
        </div>

        {/* Main 3D + Info Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <CadModelViewer
              fileUrl={order.modelFileUrl}
              format={order.modelFormat}
              fileName={order.modelFileName}
            />

            {order.designerNotes && (
              <div className="mt-5 rounded-3xl border border-[#1C1A17]/8 bg-white p-6">
                <p className="text-xs font-semibold tracking-wider text-[#8B6642] uppercase">
                  Catatan Desainer
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#4A453E]">
                  {order.designerNotes}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6 lg:col-span-4">
            {/* Project Specs */}
            <div className="rounded-3xl border border-[#1C1A17]/8 bg-white p-6">
              <h2 className="text-sm font-semibold text-[#1C1A17]">
                Detail & Spesifikasi
              </h2>
              <dl className="mt-4 space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                  <div>
                    <dt className="text-[#635D55]">Klien</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1A17]">
                      {order.clientName}
                    </dd>
                  </div>
                </div>
                {order.dimensionsText && (
                  <div className="flex items-start gap-3">
                    <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                    <div>
                      <dt className="text-[#635D55]">Dimensi</dt>
                      <dd className="mt-0.5 font-medium text-[#1C1A17]">
                        {order.dimensionsText}
                      </dd>
                    </div>
                  </div>
                )}
                {order.materialsText && (
                  <div className="flex items-start gap-3">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                    <div>
                      <dt className="text-[#635D55]">Spesifikasi Material</dt>
                      <dd className="mt-0.5 leading-relaxed font-medium text-[#1C1A17]">
                        {order.materialsText}
                      </dd>
                    </div>
                  </div>
                )}
                {order.estimatedCompletion && (
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                    <div>
                      <dt className="text-[#635D55]">Estimasi Selesai</dt>
                      <dd className="mt-0.5 font-medium text-[#1C1A17]">
                        {order.estimatedCompletion}
                      </dd>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                  <div>
                    <dt className="text-[#635D55]">Berkas 3D</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1A17]">
                      {order.modelFileName}{" "}
                      {order.modelFileSize
                        ? `(${formatBytes(order.modelFileSize)})`
                        : ""}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Client Approval & Revision Form */}
            <form
              onSubmit={handleSubmitFeedback}
              className="rounded-3xl border border-[#1C1A17]/8 bg-white p-6"
            >
              <h2 className="text-sm font-semibold text-[#1C1A17]">
                Konfirmasi / Catatan Revisi
              </h2>
              <p className="mt-1 text-xs text-[#635D55]">
                Beri tahu tim kami jika desain sudah sesuai atau perlu penyesuaian.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setApprovalChoice("Disetujui")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                    approvalChoice === "Disetujui"
                      ? "border-[#2C3A32] bg-[#2C3A32] text-white"
                      : "border-[#1C1A17]/15 bg-[#FAF8F4] text-[#4A453E]"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Setujui Desain
                </button>
                <button
                  type="button"
                  onClick={() => setApprovalChoice("Minta Revisi")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                    approvalChoice === "Minta Revisi"
                      ? "border-[#8B6642] bg-[#8B6642] text-white"
                      : "border-[#1C1A17]/15 bg-[#FAF8F4] text-[#4A453E]"
                  }`}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Minta Revisi
                </button>
              </div>

              <textarea
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder={
                  approvalChoice === "Minta Revisi"
                    ? "Tuliskan bagian yang ingin disesuaikan (ukuran, warna HPL, posisi laci, dll.)..."
                    : "Catatan tambahan (opsional)..."
                }
                className="mt-3 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
              />

              {feedbackNotice && (
                <p
                  className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                    feedbackNotice.type === "success"
                      ? "bg-[#2C3A32]/10 text-[#2C3A32]"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {feedbackNotice.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-4 w-full rounded-xl bg-[#1C1A17] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#8B6642] disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : "Kirim Konfirmasi"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
