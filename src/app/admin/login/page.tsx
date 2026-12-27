"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@bilyinterior.id");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F6F1] p-5 text-[#1C1A17]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#635D55] hover:text-[#1C1A17]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Website
        </Link>

        <div className="mt-6 rounded-3xl border border-[#1C1A17]/8 bg-white p-8 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1C1A17] text-[#D4B08C]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-editorial mt-5 text-3xl font-medium">
            Admin Bily Interior
          </h1>
          <p className="mt-1.5 text-xs text-[#635D55]">
            Masuk untuk mengelola konten website, portofolio, dan impor proyek 3D
            klien.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#4A453E]">
                Email Admin
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A453E]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#1C1A17] py-3 text-sm font-medium text-[#F8F6F1] transition-colors hover:bg-[#8B6642] disabled:opacity-60"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Panel Admin"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
