import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const feedbackSchema = z.object({
  approvalStatus: z.enum(["Disetujui", "Minta Revisi"]),
  feedback: z.string().trim().max(1500).optional().default(""),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const normalized = decodeURIComponent(code || "").trim().toUpperCase();

  const existing = await prisma.orderPreview.findFirst({
    where: { orderCode: normalized, isPublished: true },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Kode order tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input feedback tidak valid" },
        { status: 400 }
      );
    }

    if (
      parsed.data.approvalStatus === "Minta Revisi" &&
      parsed.data.feedback.length < 4
    ) {
      return NextResponse.json(
        { error: "Mohon tulis catatan revisi yang diinginkan." },
        { status: 400 }
      );
    }

    const updated = await prisma.orderPreview.update({
      where: { id: existing.id },
      data: {
        clientApprovalStatus: parsed.data.approvalStatus,
        clientFeedback: parsed.data.feedback,
        clientFeedbackAt: new Date(),
        status:
          parsed.data.approvalStatus === "Minta Revisi"
            ? "Revisi"
            : existing.status,
      },
    });

    return NextResponse.json({
      ok: true,
      clientApprovalStatus: updated.clientApprovalStatus,
      clientFeedback: updated.clientFeedback,
      clientFeedbackAt: updated.clientFeedbackAt,
      status: updated.status,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan tanggapan." },
      { status: 500 }
    );
  }
}
