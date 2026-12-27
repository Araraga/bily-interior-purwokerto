"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Box,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Wrench,
} from "lucide-react";
import AdminOrdersTab from "./AdminOrdersTab";
import {
  AdminInquiriesTab,
  AdminProjectsTab,
  AdminSecurityTab,
  AdminServicesTab,
  AdminSettingsTab,
  AdminTestimonialsFaqTab,
} from "./AdminContentTabs";

type TabId =
  | "overview"
  | "orders"
  | "settings"
  | "services"
  | "projects"
  | "testimonials"
  | "inquiries"
  | "security";

interface OverviewData {
  stats: {
    serviceCount: number;
    projectCount: number;
    orderCount: number;
    pendingReviewCount: number;
    inquiryCount: number;
    newInquiryCount: number;
  };
  recentOrders: Array<{
    id: number;
    orderCode: string;
    projectTitle: string;
    clientName: string;
    status: string;
    clientApprovalStatus: string;
  }>;
  recentInquiries: Array<{
    id: number;
    name: string;
    serviceType: string;
    status: string;
  }>;
}

export default function AdminDashboardClient({
  adminUser,
}: {
  adminUser: { email: string; name: string };
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [overview, setOverview] = useState<OverviewData | null>(null);

  const loadOverview = async () => {
    const res = await fetch("/api/admin/overview");
    if (res.ok) setOverview(await res.json());
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    {
      id: "orders",
      label: "Proyek 3D & Order",
      icon: Box,
      badge: overview?.stats.pendingReviewCount,
    },
    { id: "settings", label: "Pengaturan Situs", icon: Settings },
    { id: "services", label: "Layanan", icon: Wrench },
    { id: "projects", label: "Portofolio", icon: FolderKanban },
    { id: "testimonials", label: "Testimoni & FAQ", icon: HelpCircle },
    {
      id: "inquiries",
      label: "Pesan Masuk",
      icon: Inbox,
      badge: overview?.stats.newInquiryCount,
    },
    { id: "security", label: "Keamanan", icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1C1A17] lg:flex">
      {/* Sidebar */}
      <aside className="border-b border-[#1C1A17]/8 bg-[#1C1A17] text-[#F8F6F1] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-b-0">
        <div className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#D4B08C] uppercase">
                Bily Interior
              </p>
              <p className="text-[11px] text-[#A8A197]">Admin CMS · Purwokerto</p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="rounded-lg border border-white/15 p-1.5 text-[#D4B08C] hover:bg-white/10"
              title="Lihat Website"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <nav className="mt-6 flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#D4B08C] text-[#1C1A17]"
                      : "text-[#D4CEC5] hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-[#1C1A17] text-[#D4B08C]"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden border-t border-white/10 p-5 lg:block">
          <p className="truncate text-xs font-medium text-white">
            {adminUser.name}
          </p>
          <p className="truncate text-[11px] text-[#A8A197]">{adminUser.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2 text-xs text-[#D4CEC5] hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-editorial text-3xl font-medium">
                  Selamat datang, {adminUser.name}
                </h1>
                <p className="mt-1 text-xs text-[#635D55]">
                  Kelola seluruh konten company profile dan proyek preview 3D klien
                  dari satu tempat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab("orders")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1C1A17] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#8B6642]"
              >
                <Box className="h-4 w-4" />
                Impor Proyek 3D
              </button>
            </div>

            {overview && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5">
                    <p className="text-xs text-[#635D55]">Proyek 3D Klien</p>
                    <p className="font-editorial mt-1 text-3xl font-semibold">
                      {overview.stats.orderCount}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8B6642]">
                      {overview.stats.pendingReviewCount} menunggu review/revisi
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5">
                    <p className="text-xs text-[#635D55]">Pesan Konsultasi</p>
                    <p className="font-editorial mt-1 text-3xl font-semibold">
                      {overview.stats.inquiryCount}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8B6642]">
                      {overview.stats.newInquiryCount} pesan baru
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5">
                    <p className="text-xs text-[#635D55]">Portofolio</p>
                    <p className="font-editorial mt-1 text-3xl font-semibold">
                      {overview.stats.projectCount}
                    </p>
                    <p className="mt-1 text-[11px] text-[#635D55]">
                      Tampil di halaman utama
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5">
                    <p className="text-xs text-[#635D55]">Layanan Aktif</p>
                    <p className="font-editorial mt-1 text-3xl font-semibold">
                      {overview.stats.serviceCount}
                    </p>
                    <p className="mt-1 text-[11px] text-[#635D55]">
                      Bisa diedit kapan saja
                    </p>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold">Proyek 3D Terbaru</h2>
                      <button
                        type="button"
                        onClick={() => setTab("orders")}
                        className="text-xs font-medium text-[#8B6642] hover:underline"
                      >
                        Lihat semua
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-[#1C1A17]/8">
                      {overview.recentOrders.map((o) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between py-3 text-xs"
                        >
                          <div>
                            <p className="font-medium text-[#1C1A17]">
                              {o.projectTitle}
                            </p>
                            <p className="text-[#635D55]">
                              <span className="font-mono">{o.orderCode}</span> ·{" "}
                              {o.clientName}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F2EFE8] px-2.5 py-0.5 text-[11px] font-medium">
                            {o.clientApprovalStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold">
                        Konsultasi Terbaru
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab("inquiries")}
                        className="text-xs font-medium text-[#8B6642] hover:underline"
                      >
                        Lihat semua
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-[#1C1A17]/8">
                      {overview.recentInquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="flex items-center justify-between py-3 text-xs"
                        >
                          <div>
                            <p className="font-medium text-[#1C1A17]">
                              {inq.name}
                            </p>
                            <p className="text-[#635D55]">
                              {inq.serviceType || "Konsultasi Umum"}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F2EFE8] px-2.5 py-0.5 text-[11px] font-medium">
                            {inq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "orders" && <AdminOrdersTab onChanged={loadOverview} />}
        {tab === "settings" && <AdminSettingsTab />}
        {tab === "services" && <AdminServicesTab onChanged={loadOverview} />}
        {tab === "projects" && <AdminProjectsTab onChanged={loadOverview} />}
        {tab === "testimonials" && <AdminTestimonialsFaqTab />}
        {tab === "inquiries" && <AdminInquiriesTab onChanged={loadOverview} />}
        {tab === "security" && <AdminSecurityTab />}
      </main>
    </div>
  );
}
