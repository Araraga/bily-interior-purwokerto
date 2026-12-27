import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const projectUpdateSchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(120),
  year: z.string().trim().min(4).max(10),
  areaSqm: z.string().trim().max(40).optional().default(""),
  clientName: z.string().trim().max(100).optional().default(""),
  summary: z.string().trim().min(5).max(300),
  description: z.string().trim().max(3000).optional().default(""),
  coverImageUrl: z.string().trim().min(1).max(300),
  gallery: z.array(z.string().trim().min(1)).optional().default([]),
  featured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().optional().default(0),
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
    const parsed = projectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data proyek tidak valid" },
        { status: 400 }
      );
    }

    const item = await prisma.portfolioProject.update({
      where: { id },
      data: {
        title: parsed.data.title,
        category: parsed.data.category,
        location: parsed.data.location,
        year: parsed.data.year,
        areaSqm: parsed.data.areaSqm,
        clientName: parsed.data.clientName,
        summary: parsed.data.summary,
        description: parsed.data.description,
        coverImageUrl: parsed.data.coverImageUrl,
        galleryJson: JSON.stringify(
          parsed.data.gallery.length > 0 ? parsed.data.gallery : [parsed.data.coverImageUrl]
        ),
        featured: parsed.data.featured,
        sortOrder: parsed.data.sortOrder,
      },
    });
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui proyek." }, { status: 500 });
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
    await prisma.portfolioProject.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus proyek." }, { status: 500 });
  }
}
