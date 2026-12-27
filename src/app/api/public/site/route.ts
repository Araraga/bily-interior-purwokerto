import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [settings, services, projects, testimonials, faqs] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: 1 } }),
    prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.portfolioProject.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
    }),
    prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.faqItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
  ]);

  return NextResponse.json({
    settings,
    services: services.map((s) => ({
      ...s,
      featuresList: safeParseArray(s.features),
    })),
    projects: projects.map((p) => ({
      ...p,
      gallery: safeParseArray(p.galleryJson),
    })),
    testimonials,
    faqs,
  });
}

function safeParseArray(val: string): string[] {
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
