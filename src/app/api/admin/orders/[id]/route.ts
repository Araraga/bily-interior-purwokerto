import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const orderUpdateSchema = z.object({
  orderCode: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, "Kode order hanya boleh huruf, angka, - atau _"),
  projectTitle: z.string().trim().min(2).max(160),
  clientName: z.string().trim().min(2).max(100),
  clientPhone: z.string().trim().max(40).optional().default(""),
  roomType: z.string().trim().min(2).max(100),
  status: z
    .enum(["Desain 3D", "Revisi", "Produksi", "Instalasi", "Selesai"])
    .default("Desain 3D"),
  progress: z.coerce.number().int().min(0).max(100).default(35),
  modelFileUrl: z.string().trim().min(1).max(300),
  modelFileName: z.string().trim().min(1).max(200),
  modelFormat: z
    .enum(["stl", "step", "stp", "obj", "glb", "gltf"])
    .default("stl"),
  modelFileSize: z.coerce.number().int().min(0).optional().default(0),
  dimensionsText: z.string().trim().max(200).optional().default(""),
  materialsText: z.string().trim().max(600).optional().default(""),
  designerNotes: z.string().trim().max(2000).optional().default(""),
  estimatedCompletion: z.string().trim().max(80).optional().default(""),
  clientApprovalStatus: z
    .enum(["Menunggu Review", "Disetujui", "Minta Revisi"])
    .optional(),
  isPublished: z.boolean().optional().default(true),
});

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = Number((await context.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = orderUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const code = parsed.data.orderCode.toUpperCase();
    const conflict = await prisma.orderPreview.findFirst({
      where: { orderCode: code, NOT: { id } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Kode order ${code} sudah dipakai proyek lain.` },
        { status: 409 }
      );
    }

    const item = await prisma.orderPreview.update({
      where: { id },
      data: {
        ...parsed.data,
        orderCode: code,
      },
    });
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui proyek 3D." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = Number((await context.params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  try {
    await prisma.orderPreview.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus proyek 3D." },
      { status: 500 }
    );
  }
}
