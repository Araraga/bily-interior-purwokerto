import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    serviceCount,
    projectCount,
    orderCount,
    pendingReviewCount,
    inquiryCount,
    newInquiryCount,
    recentOrders,
    recentInquiries,
  ] = await Promise.all([
    prisma.service.count(),
    prisma.portfolioProject.count(),
    prisma.orderPreview.count(),
    prisma.orderPreview.count({
      where: { clientApprovalStatus: { in: ["Menunggu Review", "Minta Revisi"] } },
    }),
    prisma.contactInquiry.count(),
    prisma.contactInquiry.count({ where: { status: "Baru" } }),
    prisma.orderPreview.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.contactInquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    stats: {
      serviceCount,
      projectCount,
      orderCount,
      pendingReviewCount,
      inquiryCount,
      newInquiryCount,
    },
    recentOrders,
    recentInquiries,
  });
}
