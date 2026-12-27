import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const settingsSchema = z.object({
  companyName: z.string().trim().min(1).max(100),
  tagline: z.string().trim().min(1).max(160),
  shortDescription: z.string().trim().max(500),
  heroEyebrow: z.string().trim().max(120),
  heroTitle: z.string().trim().min(1).max(200),
  heroSubtitle: z.string().trim().max(500),
  heroCtaText: z.string().trim().max(60),
  heroImageUrl: z.string().trim().min(1).max(300),
  aboutTitle: z.string().trim().max(200),
  aboutBody: z.string().trim().max(2000),
  aboutImageUrl: z.string().trim().min(1).max(300),
  stat1Value: z.string().trim().max(30),
  stat1Label: z.string().trim().max(80),
  stat2Value: z.string().trim().max(30),
  stat2Label: z.string().trim().max(80),
  stat3Value: z.string().trim().max(30),
  stat3Label: z.string().trim().max(80),
  address: z.string().trim().max(300),
  city: z.string().trim().max(100),
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(30),
  email: z.string().trim().max(120),
  instagramHandle: z.string().trim().max(80),
  instagramUrl: z.string().trim().max(300),
  workingHours: z.string().trim().max(120),
  mapsEmbedUrl: z.string().trim().max(600),
  mapsLinkUrl: z.string().trim().max(600),
  footerNote: z.string().trim().max(200),
});

export async function GET() {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await prisma.siteSetting.findUnique({ where: { id: 1 } });
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengaturan tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.siteSetting.upsert({
      where: { id: 1 },
      update: parsed.data,
      create: { id: 1, ...parsed.data },
    });

    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan situs." },
      { status: 500 }
    );
  }
}
