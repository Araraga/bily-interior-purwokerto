import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const normalized = decodeURIComponent(code || "").trim().toUpperCase();

  if (!normalized || normalized.length < 3 || normalized.length > 40) {
    return NextResponse.json(
      { error: "Kode order tidak valid." },
      { status: 400 }
    );
  }

  const order = await prisma.orderPreview.findFirst({
    where: {
      orderCode: normalized,
      isPublished: true,
    },
  });

  if (!order) {
    return NextResponse.json(
      {
        error:
          "Kode order tidak ditemukan atau belum dipublikasikan. Pastikan penulisan kode sudah benar.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      id: order.id,
      orderCode: order.orderCode,
      projectTitle: order.projectTitle,
      clientName: order.clientName,
      roomType: order.roomType,
      status: order.status,
      progress: order.progress,
      modelFileUrl: order.modelFileUrl,
      modelFileName: order.modelFileName,
      modelFormat: order.modelFormat,
      modelFileSize: order.modelFileSize,
      dimensionsText: order.dimensionsText,
      materialsText: order.materialsText,
      designerNotes: order.designerNotes,
      estimatedCompletion: order.estimatedCompletion,
      clientApprovalStatus: order.clientApprovalStatus,
      clientFeedback: order.clientFeedback,
      clientFeedbackAt: order.clientFeedbackAt,
      updatedAt: order.updatedAt,
    },
  });
}
