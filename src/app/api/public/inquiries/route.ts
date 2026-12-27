import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  phone: z.string().trim().min(8, "Nomor WhatsApp/Telepon tidak valid").max(30),
  email: z.string().trim().email("Email tidak valid").optional().or(z.literal("")),
  serviceType: z.string().trim().max(100).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  budgetRange: z.string().trim().max(80).optional().default(""),
  message: z.string().trim().min(5, "Ceritakan singkat kebutuhan ruang Anda").max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data formulir belum lengkap" },
        { status: 400 }
      );
    }

    const created = await prisma.contactInquiry.create({
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || "",
        serviceType: parsed.data.serviceType,
        location: parsed.data.location,
        budgetRange: parsed.data.budgetRange,
        message: parsed.data.message,
        status: "Baru",
      },
    });

    return NextResponse.json(
      {
        id: created.id,
        message: "Pesan diterima. Tim Bily Interior akan menghubungi Anda segera.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal mengirim pesan. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
