import { prisma } from "@/lib/prisma";
import PublicHomeClient from "@/components/PublicHomeClient";

export const dynamic = "force-dynamic";

function safeParseArray(val: string): string[] {
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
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

  if (!settings) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8 text-center">
        <div>
          <h1 className="text-2xl font-semibold">Bily Interior</h1>
          <p className="mt-2 text-sm text-[#635D55]">
            Data situs belum diinisialisasi. Jalankan seed database terlebih dahulu.
          </p>
        </div>
      </main>
    );
  }

  return (
    <PublicHomeClient
      settings={settings}
      services={services.map((s) => ({
        ...s,
        featuresList: safeParseArray(s.features),
      }))}
      projects={projects.map((p) => ({
        ...p,
        gallery: safeParseArray(p.galleryJson),
      }))}
      testimonials={testimonials}
      faqs={faqs}
    />
  );
}
