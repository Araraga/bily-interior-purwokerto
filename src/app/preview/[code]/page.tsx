import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { prisma } from "@/lib/prisma";
import OrderPreviewClient from "@/components/OrderPreviewClient";

export const dynamic = "force-dynamic";

export default async function OrderPreviewPage(context: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await context.params;
  const normalized = decodeURIComponent(code || "").trim().toUpperCase();

  const [order, settings] = await Promise.all([
    prisma.orderPreview.findFirst({
      where: { orderCode: normalized, isPublished: true },
    }),
    prisma.siteSetting.findUnique({ where: { id: 1 } }),
  ]);

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F6F1] p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#1C1A17]/8 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2EFE8] text-[#8B6642]">
            <SearchX className="h-6 w-6" />
          </div>
          <h1 className="font-editorial mt-4 text-2xl font-medium">
            Kode Order Tidak Ditemukan
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#635D55]">
            Kode <span className="font-mono font-semibold">{normalized}</span>{" "}
            belum terdaftar atau belum dipublikasikan oleh tim Bily Interior.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Link
              href="/preview"
              className="rounded-xl bg-[#1C1A17] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#8B6642]"
            >
              Coba Kode Lain
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 py-2 text-xs text-[#635D55] hover:text-[#1C1A17]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <OrderPreviewClient
      order={{
        ...order,
        clientFeedbackAt: order.clientFeedbackAt
          ? order.clientFeedbackAt.toISOString()
          : null,
        updatedAt: order.updatedAt.toISOString(),
      }}
      whatsapp={settings?.whatsapp || "6289666460037"}
      companyName={settings?.companyName || "Bily Interior"}
    />
  );
}
