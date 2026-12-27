"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Box, Search } from "lucide-react";

const DEMO_CODES = [
  { code: "BLY-2026-001", label: "Kitchen Set L-Shape (STL)" },
  { code: "BLY-2026-002", label: "Built-in Wardrobe (STL)" },
  { code: "BLY-2026-003", label: "Credenza TV Custom (STEP)" },
];

export default function PreviewLookupPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError("Masukkan kode order Anda terlebih dahulu.");
      return;
    }

    setChecking(true);
    setError("");
    try {
      const res = await fetch(
        `/api/public/preview/${encodeURIComponent(cleaned)}`
      );
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Kode order tidak ditemukan.");
        setChecking(false);
        return;
      }
      router.push(`/preview/${encodeURIComponent(cleaned)}`);
    } catch {
      setError("Gagal memeriksa kode order. Coba lagi.");
      setChecking(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F6F1] text-[#1C1A17]">
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#635D55] hover:text-[#1C1A17]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda Bily Interior
        </Link>

        <div className="mt-10 rounded-3xl border border-[#1C1A17]/8 bg-white p-7 shadow-sm sm:p-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1C1A17] text-[#D4B08C]">
            <Box className="h-6 w-6" />
          </div>

          <h1 className="font-editorial mt-5 text-3xl font-medium sm:text-4xl">
            Portal Preview 3D Klien
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#57514A]">
            Masukkan kode order yang diberikan tim Bily Interior untuk melihat
            model 3D proyek Anda secara interaktif, memeriksa spesifikasi
            material, serta mengirim persetujuan atau catatan revisi.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8B6642]" />
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError("");
                }}
                placeholder="Masukkan Kode Order (Contoh: BLY-2026-001)"
                className="w-full rounded-2xl border border-[#1C1A17]/15 bg-[#FAF8F4] py-3.5 pr-4 pl-11 font-mono text-sm uppercase focus:border-[#8B6642] focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={checking}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1C1A17] px-6 py-3.5 text-sm font-medium text-[#F8F6F1] transition-colors hover:bg-[#8B6642] disabled:opacity-60"
            >
              {checking ? "Mencari proyek..." : "Buka Preview 3D"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-8 border-t border-[#1C1A17]/8 pt-6">
            <p className="text-xs font-medium text-[#635D55]">
              Ingin mencoba tampilan viewer 3D? Klik salah satu kode demo:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_CODES.map((d) => (
                <Link
                  key={d.code}
                  href={`/preview/${d.code}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#1C1A17]/12 bg-[#FAF8F4] px-3.5 py-1.5 text-xs transition-colors hover:border-[#8B6642] hover:text-[#8B6642]"
                >
                  <span className="font-mono font-semibold">{d.code}</span>
                  <span className="text-[#635D55]">· {d.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
