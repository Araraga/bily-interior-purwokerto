"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Box,
  Check,
  Copy,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";

const CadModelViewer = dynamic(() => import("../CadModelViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-2xl bg-[#F3EFE8] text-xs text-[#635D55]">
      Memuat preview 3D...
    </div>
  ),
});

export interface OrderPreviewRecord {
  id: number;
  orderCode: string;
  projectTitle: string;
  clientName: string;
  clientPhone: string;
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
  isPublished: boolean;
  updatedAt: string;
}

const EMPTY_FORM = {
  orderCode: "",
  projectTitle: "",
  clientName: "",
  clientPhone: "",
  roomType: "Kitchen Set & Pantry",
  status: "Desain 3D",
  progress: 35,
  modelFileUrl: "",
  modelFileName: "",
  modelFormat: "stl",
  modelFileSize: 0,
  dimensionsText: "",
  materialsText: "",
  designerNotes: "",
  estimatedCompletion: "",
  clientApprovalStatus: "Menunggu Review",
  isPublished: true,
};

export default function AdminOrdersTab({
  onChanged,
}: {
  onChanged?: () => void;
}) {
  const [items, setItems] = useState<OrderPreviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/orders");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (item: OrderPreviewRecord) => {
    setEditingId(item.id);
    setForm({
      orderCode: item.orderCode,
      projectTitle: item.projectTitle,
      clientName: item.clientName,
      clientPhone: item.clientPhone,
      roomType: item.roomType,
      status: item.status,
      progress: item.progress,
      modelFileUrl: item.modelFileUrl,
      modelFileName: item.modelFileName,
      modelFormat: item.modelFormat,
      modelFileSize: item.modelFileSize,
      dimensionsText: item.dimensionsText,
      materialsText: item.materialsText,
      designerNotes: item.designerNotes,
      estimatedCompletion: item.estimatedCompletion,
      clientApprovalStatus: item.clientApprovalStatus,
      isPublished: item.isPublished,
    });
    setError("");
    setModalOpen(true);
  };

  const handleModelUpload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "models");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah file 3D.");
      } else {
        setForm((prev) => ({
          ...prev,
          modelFileUrl: data.url,
          modelFileName: data.fileName,
          modelFormat: data.ext,
          modelFileSize: data.size,
        }));
      }
    } catch {
      setError("Gagal mengunggah file 3D.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.modelFileUrl) {
      setError("Mohon unggah file 3D (.stl, .step, .stp, .obj, atau .glb) terlebih dahulu.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const url = editingId
        ? `/api/admin/orders/${editingId}`
        : "/api/admin/orders";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan proyek 3D.");
      } else {
        setModalOpen(false);
        await loadOrders();
        onChanged?.();
      }
    } catch {
      setError("Terjadi kesalahan saat menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, code: string) => {
    if (!confirm(`Hapus proyek 3D dengan kode order ${code}?`)) return;
    const res = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadOrders();
      onChanged?.();
    }
  };

  const copyPreviewLink = (code: string) => {
    const link = `${window.location.origin}/preview/${encodeURIComponent(code)}`;
    navigator.clipboard.writeText(link);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#1C1A17]">
            Proyek 3D & Kode Order Klien
          </h2>
          <p className="mt-0.5 text-xs text-[#635D55]">
            Impor file CAD (.STL, .STEP/.STP, .OBJ, .GLB) dan bagikan kode order
            ke klien untuk preview interaktif.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C1A17] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#8B6642]"
        >
          <Plus className="h-4 w-4" />
          Impor Proyek 3D Baru
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-8 text-center text-xs text-[#635D55]">
          Memuat data proyek 3D...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#1C1A17]/20 bg-white p-10 text-center">
          <Box className="mx-auto h-8 w-8 text-[#8B6642]" />
          <p className="mt-3 text-sm font-medium">Belum ada proyek 3D</p>
          <p className="mt-1 text-xs text-[#635D55]">
            Klik tombol &ldquo;Impor Proyek 3D Baru&rdquo; untuk mengunggah file STL/STEP.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5 transition-shadow hover:shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#1C1A17] px-3 py-0.5 font-mono text-xs font-semibold text-[#D4B08C]">
                      {item.orderCode}
                    </span>
                    <span className="rounded-full bg-[#F2EFE8] px-2.5 py-0.5 text-[11px] font-medium uppercase text-[#8B6642]">
                      .{item.modelFormat}
                    </span>
                    <span className="rounded-full bg-[#EFECE4] px-2.5 py-0.5 text-[11px] font-medium text-[#1C1A17]">
                      {item.status} ({item.progress}%)
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        item.clientApprovalStatus === "Disetujui"
                          ? "bg-[#2C3A32]/12 text-[#2C3A32]"
                          : item.clientApprovalStatus === "Minta Revisi"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {item.clientApprovalStatus}
                    </span>
                    {!item.isPublished && (
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-700">
                        Draft (Tersembunyi)
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#1C1A17]">
                    {item.projectTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#635D55]">
                    Klien: <strong className="text-[#1C1A17]">{item.clientName}</strong> ·{" "}
                    {item.roomType} · File: {item.modelFileName}
                  </p>
                  {item.clientFeedback && (
                    <div className="mt-3 rounded-xl bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#4A453E]">
                      <span className="font-semibold text-[#8B6642]">
                        Catatan Klien:{" "}
                      </span>
                      {item.clientFeedback}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyPreviewLink(item.orderCode)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1C1A17]/15 px-3 py-1.5 text-xs font-medium text-[#1C1A17] hover:bg-[#F2EFE8]"
                  >
                    {copiedCode === item.orderCode ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2C3A32]" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Salin Link
                      </>
                    )}
                  </button>
                  <a
                    href={`/preview/${encodeURIComponent(item.orderCode)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1C1A17]/15 px-3 py-1.5 text-xs font-medium text-[#1C1A17] hover:border-[#8B6642] hover:text-[#8B6642]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Preview
                  </a>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#1C1A17]/15 px-3 py-1.5 text-xs font-medium hover:bg-[#F2EFE8]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.orderCode)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A17]/70 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1C1A17]/8 pb-4">
              <h3 className="text-lg font-semibold">
                {editingId ? "Edit Proyek 3D Klien" : "Impor Proyek 3D Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-[#F2EFE8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              {/* 3D File Upload Dropzone */}
              <div className="rounded-2xl border-2 border-dashed border-[#8B6642]/35 bg-[#FAF8F4] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1C1A17]">
                      File Model 3D (.STL, .STEP, .STP, .OBJ, .GLB, .GLTF) *
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#635D55]">
                      Maksimal 50 MB. File akan langsung dapat diputar 360° oleh klien.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1C1A17] px-4 py-2 text-xs font-medium text-white hover:bg-[#8B6642]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Mengunggah..." : "Pilih File 3D"}
                    <input
                      type="file"
                      accept=".stl,.step,.stp,.obj,.glb,.gltf"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleModelUpload(f);
                      }}
                    />
                  </label>
                </div>

                {form.modelFileUrl && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2 text-xs">
                      <span className="font-medium text-[#1C1A17]">
                        Terunggah: {form.modelFileName} (
                        {form.modelFormat.toUpperCase()})
                      </span>
                      <span className="text-[#2C3A32]">Siap dipreview</span>
                    </div>
                    <CadModelViewer
                      fileUrl={form.modelFileUrl}
                      format={form.modelFormat}
                      fileName={form.modelFileName}
                      heightClass="h-64"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Kode Order (kosongkan untuk otomatis)
                  </label>
                  <input
                    type="text"
                    value={form.orderCode}
                    onChange={(e) =>
                      setForm({ ...form, orderCode: e.target.value.toUpperCase() })
                    }
                    placeholder="Contoh: BLY-2026-004"
                    className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 font-mono text-xs uppercase focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Judul Proyek *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.projectTitle}
                    onChange={(e) =>
                      setForm({ ...form, projectTitle: e.target.value })
                    }
                    placeholder="Contoh: Kitchen Set Minimalis — Sokaraja"
                    className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Nama Klien *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clientName}
                    onChange={(e) =>
                      setForm({ ...form, clientName: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    No. WhatsApp Klien
                  </label>
                  <input
                    type="text"
                    value={form.clientPhone}
                    onChange={(e) =>
                      setForm({ ...form, clientPhone: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Jenis Ruang / Produk *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.roomType}
                    onChange={(e) =>
                      setForm({ ...form, roomType: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4A453E]">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                    >
                      <option value="Desain 3D">Desain 3D</option>
                      <option value="Revisi">Revisi</option>
                      <option value="Produksi">Produksi</option>
                      <option value="Instalasi">Instalasi</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A453E]">
                      Progres (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={form.progress}
                      onChange={(e) =>
                        setForm({ ...form, progress: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Dimensi
                  </label>
                  <input
                    type="text"
                    value={form.dimensionsText}
                    onChange={(e) =>
                      setForm({ ...form, dimensionsText: e.target.value })
                    }
                    placeholder="Contoh: 300 × 60 × 240 cm"
                    className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Estimasi Selesai
                  </label>
                  <input
                    type="text"
                    value={form.estimatedCompletion}
                    onChange={(e) =>
                      setForm({ ...form, estimatedCompletion: e.target.value })
                    }
                    placeholder="Contoh: 25 Januari 2027"
                    className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A453E]">
                  Spesifikasi Material
                </label>
                <input
                  type="text"
                  value={form.materialsText}
                  onChange={(e) =>
                    setForm({ ...form, materialsText: e.target.value })
                  }
                  placeholder="Multipleks 18mm, HPL Taco, Engsel Soft-Close..."
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A453E]">
                  Catatan Desainer untuk Klien
                </label>
                <textarea
                  rows={3}
                  value={form.designerNotes}
                  onChange={(e) =>
                    setForm({ ...form, designerNotes: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4A453E]">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm({ ...form, isPublished: e.target.checked })
                  }
                />
                Publikasikan (bisa diakses klien lewat halaman Preview Kode Order)
              </label>

              {error && (
                <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-[#1C1A17]/8 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#1C1A17]/15 px-4 py-2 text-xs font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="rounded-xl bg-[#1C1A17] px-5 py-2 text-xs font-medium text-white hover:bg-[#8B6642] disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Proyek 3D"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
