import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { sanitizeSlug } from "@/lib/uploads";

const serviceSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(120).optional(),
  summary: z.string().trim().min(5).max(300),
  description: z.string().trim().max(2000).optional().default(""),
  features: z.array(z.string().trim().min(1)).optional().default([]),
  imageUrl: z.string().trim().min(1).max(300),
  sortOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data layanan tidak valid" },
        { status: 400 }
      );
    }

    const baseSlug = sanitizeSlug(parsed.data.slug || parsed.data.title) || "layanan";
    const existing = await prisma.service.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const item = await prisma.service.create({
      data: {
        title: parsed.data.title,
        slug,
        summary: parsed.data.summary,
        description: parsed.data.description,
        features: JSON.stringify(parsed.data.features),
        imageUrl: parsed.data.imageUrl,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah layanan." }, { status: 500 });
  }
}
