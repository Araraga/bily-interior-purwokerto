import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  roleOrLocation: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(10).max(800),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  projectLabel: z.string().trim().max(100).optional().default(""),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
});

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = testimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data testimoni tidak valid" },
        { status: 400 }
      );
    }

    const item = await prisma.testimonial.create({ data: parsed.data });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah testimoni." }, { status: 500 });
  }
}
