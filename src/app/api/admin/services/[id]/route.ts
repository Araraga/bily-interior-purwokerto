import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const updateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(5).max(300),
  description: z.string().trim().max(2000).optional().default(""),
  features: z.array(z.string().trim().min(1)).optional().default([]),
  imageUrl: z.string().trim().min(1).max(300),
  sortOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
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
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid" },
        { status: 400 }
      );
    }

    const item = await prisma.service.update({
      where: { id },
      data: {
        title: parsed.data.title,
        summary: parsed.data.summary,
        description: parsed.data.description,
        features: JSON.stringify(parsed.data.features),
        imageUrl: parsed.data.imageUrl,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui layanan." }, { status: 500 });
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
    await prisma.service.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus layanan." }, { status: 500 });
  }
}
