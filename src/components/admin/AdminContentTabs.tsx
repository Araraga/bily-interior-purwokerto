"use client";

import { useEffect, useState } from "react";
import {
  Check,
  MessageSquare,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";

async function uploadImageFile(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("kind", "images");
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Gagal upload gambar");
  return data.url;
}

/* ============================================================
   1. SITE SETTINGS TAB (100% Editable Company Profile)
   ============================================================ */
export function AdminSettingsTab() {
  const [form, setForm] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => setForm(d.settings));
  }, []);

  if (!form) {
    return (
      <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-8 text-xs text-[#635D55]">
        Memuat pengaturan situs...
      </div>
    );
  }

  const handleImageChange = async (field: string, file: File) => {
    setUploadingField(field);
    try {
      const url = await uploadImageFile(file);
      setForm((prev) => (prev ? { ...prev, [field]: url } : prev));
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Upload gagal");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setNotice("Pengaturan situs berhasil disimpan dan langsung aktif di halaman depan.");
    } else {
      const data = await res.json();
      setNotice(data.error || "Gagal menyimpan pengaturan.");
    }
  };

  const field = (label: string, key: string, textarea = false) => (
    <div>
      <label className="block text-xs font-medium text-[#4A453E]">{label}</label>
      {textarea ? (
        <textarea
          rows={3}
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
        />
      ) : (
        <input
          type="text"
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs focus:border-[#8B6642] focus:bg-white focus:outline-none"
        />
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Pengaturan Situs & Identitas</h2>
          <p className="mt-0.5 text-xs text-[#635D55]">
            Edit seluruh teks hero, profil perusahaan, statistik, alamat Purwokerto,
            kontak, Instagram, dan peta.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C1A17] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#8B6642] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>

      {notice && (
        <div className="rounded-xl bg-[#2C3A32]/10 px-4 py-3 text-xs font-medium text-[#2C3A32]">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Brand & Hero */}
        <div className="space-y-4 rounded-2xl border border-[#1C1A17]/8 bg-white p-6">
          <h3 className="text-sm font-semibold">Identitas & Hero Utama</h3>
          {field("Nama Perusahaan", "companyName")}
          {field("Tagline", "tagline")}
          {field("Deskripsi Singkat", "shortDescription", true)}
          {field("Label Atas Hero (Eyebrow)", "heroEyebrow")}
          {field("Judul Utama Hero", "heroTitle", true)}
          {field("Subjudul Hero", "heroSubtitle", true)}
          {field("Teks Tombol Utama", "heroCtaText")}

          <div>
            <label className="block text-xs font-medium text-[#4A453E]">
              Gambar Hero Utama
            </label>
            <div className="mt-2 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.heroImageUrl}
                alt="Hero"
                className="h-16 w-24 rounded-xl object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1C1A17]/15 px-3.5 py-2 text-xs font-medium hover:bg-[#F2EFE8]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === "heroImageUrl" ? "Mengunggah..." : "Ganti Foto"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageChange("heroImageUrl", f);
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* About & Stats */}
        <div className="space-y-4 rounded-2xl border border-[#1C1A17]/8 bg-white p-6">
          <h3 className="text-sm font-semibold">Tentang Kami & Statistik</h3>
          {field("Judul Bagian Tentang", "aboutTitle")}
          {field("Isi Cerita Perusahaan", "aboutBody", true)}

          <div>
            <label className="block text-xs font-medium text-[#4A453E]">
              Foto Workshop / Studio
            </label>
            <div className="mt-2 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.aboutImageUrl}
                alt="About"
                className="h-16 w-24 rounded-xl object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1C1A17]/15 px-3.5 py-2 text-xs font-medium hover:bg-[#F2EFE8]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === "aboutImageUrl" ? "Mengunggah..." : "Ganti Foto"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageChange("aboutImageUrl", f);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {field("Angka Stat 1", "stat1Value")}
            {field("Label Stat 1", "stat1Label")}
            {field("Angka Stat 2", "stat2Value")}
            {field("Label Stat 2", "stat2Label")}
            {field("Angka Stat 3", "stat3Value")}
            {field("Label Stat 3", "stat3Label")}
          </div>
        </div>

        {/* Contact & Maps */}
        <div className="space-y-4 rounded-2xl border border-[#1C1A17]/8 bg-white p-6 lg:col-span-2">
          <h3 className="text-sm font-semibold">Kontak, Sosial Media & Google Maps</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("Alamat Lengkap", "address", true)}
            {field("Kota / Wilayah", "city")}
            {field("No. Telepon (Tampil)", "phone")}
            {field("No. WhatsApp (Format 628xxx)", "whatsapp")}
            {field("Email", "email")}
            {field("Jam Operasional", "workingHours")}
            {field("Username Instagram", "instagramHandle")}
            {field("URL Instagram", "instagramUrl")}
            {field("Google Maps Embed URL", "mapsEmbedUrl")}
            {field("Google Maps Direct Link", "mapsLinkUrl")}
            <div className="sm:col-span-2">{field("Catatan Footer", "footerNote")}</div>
          </div>
        </div>
      </div>
    </form>
  );
}

/* ============================================================
   2. SERVICES TAB
   ============================================================ */
interface ServiceRow {
  id: number;
  title: string;
  summary: string;
  description: string;
  features: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export function AdminServicesTab({ onChanged }: { onChanged?: () => void }) {
  const [items, setItems] = useState<ServiceRow[]>([]);
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    summary: "",
    description: "",
    featuresText: "",
    imageUrl: "/images/service-kitchen.jpg",
    sortOrder: 0,
    isActive: true,
  });

  const load = async () => {
    const res = await fetch("/api/admin/services");
    if (res.ok) setItems((await res.json()).items || []);
  };
  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setCreating(true);
    setForm({
      title: "",
      summary: "",
      description: "",
      featuresText: "",
      imageUrl: "/images/service-kitchen.jpg",
      sortOrder: items.length + 1,
      isActive: true,
    });
  };

  const openEdit = (row: ServiceRow) => {
    let feats: string[] = [];
    try {
      feats = JSON.parse(row.features);
    } catch {
      feats = [];
    }
    setEditing(row);
    setCreating(false);
    setForm({
      title: row.title,
      summary: row.summary,
      description: row.description,
      featuresText: feats.join("\n"),
      imageUrl: row.imageUrl,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      summary: form.summary,
      description: form.description,
      features: form.featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: form.imageUrl,
      sortOrder: form.sortOrder,
      isActive: form.isActive,
    };
    const url = editing
      ? `/api/admin/services/${editing.id}`
      : "/api/admin/services";
    const res = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditing(null);
      setCreating(false);
      await load();
      onChanged?.();
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Hapus layanan ini?")) return;
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    await load();
    onChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Kelola Layanan</h2>
          <p className="mt-0.5 text-xs text-[#635D55]">
            Tambah, ubah foto, atau perbarui daftar layanan di halaman utama.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C1A17] px-4 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
        >
          <Plus className="h-4 w-4" />
          Tambah Layanan
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex gap-4 rounded-2xl border border-[#1C1A17]/8 bg-white p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl}
              alt={item.title}
              className="h-24 w-28 shrink-0 rounded-xl object-cover"
            />
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    item.isActive
                      ? "bg-[#2C3A32]/10 text-[#2C3A32]"
                      : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {item.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-[#635D55]">
                {item.summary}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#1C1A17]/15 px-2.5 py-1 text-xs hover:bg-[#F2EFE8]"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" /> Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(creating || editing) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A17]/70 p-4"
          onClick={() => {
            setCreating(false);
            setEditing(null);
          }}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {editing ? "Edit Layanan" : "Tambah Layanan Baru"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium">Nama Layanan *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">Ringkasan *</label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">
                Poin Keunggulan (1 baris per poin)
              </label>
              <textarea
                rows={4}
                value={form.featuresText}
                onChange={(e) =>
                  setForm({ ...form, featuresText: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.imageUrl}
                alt="Preview"
                className="h-16 w-24 rounded-xl object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs font-medium hover:bg-[#F2EFE8]">
                <Upload className="h-3.5 w-3.5" /> Upload Foto
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const url = await uploadImageFile(f);
                      setForm((prev) => ({ ...prev, imageUrl: url }));
                    }
                  }}
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              Tampilkan di halaman utama
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="rounded-xl border border-[#1C1A17]/15 px-4 py-2 text-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1C1A17] px-5 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   3. PORTFOLIO PROJECTS TAB
   ============================================================ */
interface ProjectRow {
  id: number;
  title: string;
  category: string;
  location: string;
  year: string;
  areaSqm: string;
  clientName: string;
  summary: string;
  description: string;
  coverImageUrl: string;
  featured: boolean;
  sortOrder: number;
}

export function AdminProjectsTab({ onChanged }: { onChanged?: () => void }) {
  const [items, setItems] = useState<ProjectRow[]>([]);
  const [editing, setEditing] = useState<ProjectRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Hunian",
    location: "Purwokerto",
    year: "2026",
    areaSqm: "",
    clientName: "",
    summary: "",
    description: "",
    coverImageUrl: "/images/hero-living.jpg",
    featured: true,
    sortOrder: 0,
  });

  const load = async () => {
    const res = await fetch("/api/admin/projects");
    if (res.ok) setItems((await res.json()).items || []);
  };
  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setCreating(true);
    setForm({
      title: "",
      category: "Hunian",
      location: "Purwokerto",
      year: "2026",
      areaSqm: "",
      clientName: "",
      summary: "",
      description: "",
      coverImageUrl: "/images/hero-living.jpg",
      featured: true,
      sortOrder: items.length + 1,
    });
  };

  const openEdit = (p: ProjectRow) => {
    setEditing(p);
    setCreating(false);
    setForm({
      title: p.title,
      category: p.category,
      location: p.location,
      year: p.year,
      areaSqm: p.areaSqm,
      clientName: p.clientName,
      summary: p.summary,
      description: p.description,
      coverImageUrl: p.coverImageUrl,
      featured: p.featured,
      sortOrder: p.sortOrder,
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing
      ? `/api/admin/projects/${editing.id}`
      : "/api/admin/projects";
    const res = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setEditing(null);
      setCreating(false);
      await load();
      onChanged?.();
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Hapus proyek portofolio ini?")) return;
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    await load();
    onChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Kelola Portofolio</h2>
          <p className="mt-0.5 text-xs text-[#635D55]">
            Tambah atau edit hasil pengerjaan proyek Bily Interior.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C1A17] px-4 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
        >
          <Plus className="h-4 w-4" />
          Tambah Portofolio
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <div
            key={p.id}
            className="overflow-hidden rounded-2xl border border-[#1C1A17]/8 bg-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.coverImageUrl}
              alt={p.title}
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-4">
              <span className="rounded-full bg-[#F2EFE8] px-2.5 py-0.5 text-[10px] font-medium text-[#8B6642]">
                {p.category}
              </span>
              <h3 className="mt-2 text-sm font-semibold">{p.title}</h3>
              <p className="text-xs text-[#635D55]">
                {p.location} · {p.year}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#1C1A17]/15 px-2.5 py-1 text-xs hover:bg-[#F2EFE8]"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(p.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" /> Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(creating || editing) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A17]/70 p-4"
          onClick={() => {
            setCreating(false);
            setEditing(null);
          }}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {editing ? "Edit Portofolio" : "Tambah Portofolio Baru"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium">Judul Proyek *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Kategori *</label>
                <input
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  placeholder="Hunian / Kitchen Set / Komersial / Dekorasi"
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Lokasi *</label>
                <input
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Tahun *</label>
                <input
                  required
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Luas Area</label>
                <input
                  value={form.areaSqm}
                  onChange={(e) =>
                    setForm({ ...form, areaSqm: e.target.value })
                  }
                  placeholder="Contoh: 24 m²"
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Nama Klien</label>
                <input
                  value={form.clientName}
                  onChange={(e) =>
                    setForm({ ...form, clientName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium">Ringkasan *</label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">Deskripsi Lengkap</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.coverImageUrl}
                alt="Cover"
                className="h-16 w-24 rounded-xl object-cover"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs font-medium hover:bg-[#F2EFE8]">
                <Upload className="h-3.5 w-3.5" /> Upload Foto Proyek
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const url = await uploadImageFile(f);
                      setForm((prev) => ({ ...prev, coverImageUrl: url }));
                    }
                  }}
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="rounded-xl border border-[#1C1A17]/15 px-4 py-2 text-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1C1A17] px-5 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   4. TESTIMONIALS & FAQ TAB
   ============================================================ */
interface TestimonialRow {
  id: number;
  clientName: string;
  roleOrLocation: string;
  quote: string;
  rating: number;
  projectLabel: string;
  isActive: boolean;
}
interface FaqRow {
  id: number;
  question: string;
  answer: string;
  isActive: boolean;
}

export function AdminTestimonialsFaqTab() {
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [tForm, setTForm] = useState({
    clientName: "",
    roleOrLocation: "",
    quote: "",
    rating: 5,
    projectLabel: "",
  });
  const [fForm, setFForm] = useState({ question: "", answer: "" });

  const load = async () => {
    const [tr, fr] = await Promise.all([
      fetch("/api/admin/testimonials").then((r) => r.json()),
      fetch("/api/admin/faqs").then((r) => r.json()),
    ]);
    setTestimonials(tr.items || []);
    setFaqs(fr.items || []);
  };
  useEffect(() => {
    load();
  }, []);

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tForm),
    });
    if (res.ok) {
      setTForm({
        clientName: "",
        roleOrLocation: "",
        quote: "",
        rating: 5,
        projectLabel: "",
      });
      load();
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fForm),
    });
    if (res.ok) {
      setFForm({ question: "", answer: "" });
      load();
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Testimonials */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Testimoni Klien</h2>
        <form
          onSubmit={addTestimonial}
          className="space-y-3 rounded-2xl border border-[#1C1A17]/8 bg-white p-5"
        >
          <p className="text-xs font-semibold text-[#8B6642]">Tambah Testimoni</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Nama Klien"
              value={tForm.clientName}
              onChange={(e) =>
                setTForm({ ...tForm, clientName: e.target.value })
              }
              className="rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Lokasi / Peran"
              value={tForm.roleOrLocation}
              onChange={(e) =>
                setTForm({ ...tForm, roleOrLocation: e.target.value })
              }
              className="rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
            />
          </div>
          <input
            placeholder="Label Proyek (opsional)"
            value={tForm.projectLabel}
            onChange={(e) =>
              setTForm({ ...tForm, projectLabel: e.target.value })
            }
            className="w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Ulasan klien..."
            value={tForm.quote}
            onChange={(e) => setTForm({ ...tForm, quote: e.target.value })}
            className="w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#1C1A17] px-4 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
          >
            Simpan Testimoni
          </button>
        </form>

        <div className="space-y-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#1C1A17]/8 bg-white p-4"
            >
              <div>
                <p className="text-xs font-semibold">
                  {t.clientName} ·{" "}
                  <span className="font-normal text-[#635D55]">
                    {t.roleOrLocation}
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#4A453E]">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/testimonials/${t.id}`, {
                    method: "DELETE",
                  });
                  load();
                }}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Pertanyaan Umum (FAQ)</h2>
        <form
          onSubmit={addFaq}
          className="space-y-3 rounded-2xl border border-[#1C1A17]/8 bg-white p-5"
        >
          <p className="text-xs font-semibold text-[#8B6642]">Tambah FAQ</p>
          <input
            required
            placeholder="Pertanyaan"
            value={fForm.question}
            onChange={(e) => setFForm({ ...fForm, question: e.target.value })}
            className="w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Jawaban ringkas & jelas..."
            value={fForm.answer}
            onChange={(e) => setFForm({ ...fForm, answer: e.target.value })}
            className="w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#1C1A17] px-4 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
          >
            Simpan FAQ
          </button>
        </form>

        <div className="space-y-3">
          {faqs.map((f) => (
            <div
              key={f.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#1C1A17]/8 bg-white p-4"
            >
              <div>
                <p className="text-xs font-semibold">{f.question}</p>
                <p className="mt-1 text-xs text-[#635D55]">{f.answer}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/faqs/${f.id}`, { method: "DELETE" });
                  load();
                }}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   5. INQUIRIES TAB
   ============================================================ */
interface InquiryRow {
  id: number;
  name: string;
  phone: string;
  email: string;
  serviceType: string;
  location: string;
  budgetRange: string;
  message: string;
  status: string;
  adminNotes: string;
  createdAt: string;
}

export function AdminInquiriesTab({ onChanged }: { onChanged?: () => void }) {
  const [items, setItems] = useState<InquiryRow[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin/inquiries");
    if (res.ok) setItems((await res.json()).items || []);
  };
  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string, adminNotes: string) => {
    await fetch(`/api/admin/inquiries/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminNotes }),
    });
    await load();
    onChanged?.();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Pesan & Permintaan Konsultasi</h2>
        <p className="mt-0.5 text-xs text-[#635D55]">
          Semua pesan dari formulir kontak website masuk ke sini.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-8 text-center text-xs text-[#635D55]">
          Belum ada pesan masuk.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((inq) => (
            <div
              key={inq.id}
              className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{inq.name}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        inq.status === "Baru"
                          ? "bg-amber-100 text-amber-900"
                          : inq.status === "Dihubungi"
                          ? "bg-blue-100 text-blue-900"
                          : "bg-[#2C3A32]/12 text-[#2C3A32]"
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#635D55]">
                    {inq.phone}
                    {inq.location ? ` · ${inq.location}` : ""}
                    {inq.serviceType ? ` · ${inq.serviceType}` : ""}
                    {inq.budgetRange ? ` · ${inq.budgetRange}` : ""}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#3E3933]">
                    {inq.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      updateStatus(inq.id, e.target.value, inq.adminNotes)
                    }
                    className="rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3 py-1.5 text-xs"
                  >
                    <option value="Baru">Baru</option>
                    <option value="Dihubungi">Dihubungi</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                  <a
                    href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, "").replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#1C1A17] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#8B6642]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    WA
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm("Hapus pesan ini?")) return;
                      await fetch(`/api/admin/inquiries/${inq.id}`, {
                        method: "DELETE",
                      });
                      await load();
                      onChanged?.();
                    }}
                    className="rounded-xl border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   6. SECURITY / PASSWORD TAB
   ============================================================ */
export function AdminSecurityTab() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg({ type: "ok", text: "Password admin berhasil diperbarui." });
      setCurrentPassword("");
      setNewPassword("");
    } else {
      setMsg({ type: "err", text: data.error || "Gagal mengganti password." });
    }
  };

  return (
    <form
      onSubmit={submit}
      className="max-w-md space-y-4 rounded-2xl border border-[#1C1A17]/8 bg-white p-6"
    >
      <h2 className="text-lg font-semibold">Keamanan Akun Admin</h2>
      <div>
        <label className="block text-xs font-medium">Password Saat Ini</label>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
        />
      </div>
      <div>
        <label className="block text-xs font-medium">
          Password Baru (minimal 8 karakter)
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#1C1A17]/15 px-3 py-2 text-xs"
        />
      </div>
      {msg && (
        <p
          className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium ${
            msg.type === "ok"
              ? "bg-[#2C3A32]/10 text-[#2C3A32]"
              : "bg-red-50 text-red-700"
          }`}
        >
          {msg.type === "ok" && <Check className="h-3.5 w-3.5" />}
          {msg.text}
        </p>
      )}
      <button
        type="submit"
        className="rounded-xl bg-[#1C1A17] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#8B6642]"
      >
        Perbarui Password
      </button>
    </form>
  );
}
