import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { generateOrderCode } from "@/lib/uploads";

const orderSchema = z.object({
  orderCode: z
    .string()
    .trim()
    .max(40)
    .regex(/^[A-Za-z0-9_-]*$/, "Kode order hanya boleh huruf, angka, - atau _")
    .optional()
    .default(""),
  projectTitle: z.string().trim().min(2, "Judul proyek wajib diisi").max(160),
  clientName: z.string().trim().min(2, "Nama klien wajib diisi").max(100),
  clientPhone: z.string().trim().max(40).optional().default(""),
  roomType: z.string().trim().min(2).max(100),
  status: z
    .enum(["Desain 3D", "Revisi", "Produksi", "Instalasi", "Selesai"])
    .default("Desain 3D"),
  progress: z.coerce.number().int().min(0).max(100).default(35),
  modelFileUrl: z.string().trim().min(1, "File 3D wajib diunggah").max(300),
  modelFileName: z.string().trim().min(1).max(200),
  modelFormat: z
    .enum(["stl", "step", "stp", "obj", "glb", "gltf"])
    .default("stl"),
  modelFileSize: z.coerce.number().int().min(0).optional().default(0),
  dimensionsText: z.string().trim().max(200).optional().default(""),
  materialsText: z.string().trim().max(600).optional().default(""),
  designerNotes: z.string().trim().max(2000).optional().default(""),
  estimatedCompletion: z.string().trim().max(80).optional().default(""),
  isPublished: z.boolean().optional().default(true),
});

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.orderPreview.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data proyek 3D tidak valid" },
        { status: 400 }
      );
    }

    const code = (parsed.data.orderCode || generateOrderCode()).toUpperCase();
    const existing = await prisma.orderPreview.findUnique({
      where: { orderCode: code },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Kode order ${code} sudah digunakan. Gunakan kode lain.` },
        { status: 409 }
      );
    }

    const item = await prisma.orderPreview.create({
      data: {
        ...parsed.data,
        orderCode: code,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal membuat proyek 3D." },
      { status: 500 }
    );
  }
}
