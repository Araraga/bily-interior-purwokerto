"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  Clock,
  Camera,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import Navbar from "./Navbar";

interface SiteSetting {
  companyName: string;
  tagline: string;
  shortDescription: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroImageUrl: string;
  aboutTitle: string;
  aboutBody: string;
  aboutImageUrl: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  address: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  workingHours: string;
  mapsEmbedUrl: string;
  mapsLinkUrl: string;
  footerNote: string;
}

interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  featuresList: string[];
  imageUrl: string;
}

interface ProjectItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  location: string;
  year: string;
  areaSqm: string;
  clientName: string;
  summary: string;
  description: string;
  coverImageUrl: string;
  gallery: string[];
  featured: boolean;
}

interface TestimonialItem {
  id: number;
  clientName: string;
  roleOrLocation: string;
  quote: string;
  rating: number;
  projectLabel: string;
}

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

interface Props {
  settings: SiteSetting;
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export default function PublicHomeClient({
  settings,
  services,
  projects,
  testimonials,
  faqs,
}: Props) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [openFaqId, setOpenFaqId] = useState<number | null>(faqs[0]?.id ?? null);
  const [orderCodeInput, setOrderCodeInput] = useState("");

  // Contact form state
  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    email: "",
    serviceType: services[0]?.title || "",
    location: "",
    budgetRange: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category)));
    return ["Semua", ...cats];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "Semua") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const handleOrderCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderCodeInput.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/preview/${encodeURIComponent(cleaned)}`);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      const res = await fetch("/api/public/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitMessage({
          type: "error",
          text: data.error || "Gagal mengirim pesan.",
        });
      } else {
        setSubmitMessage({
          type: "success",
          text:
            data.message ||
            "Terima kasih, pesan Anda sudah kami terima. Tim kami akan segera menghubungi Anda.",
        });
        setFormState({
          name: "",
          phone: "",
          email: "",
          serviceType: services[0]?.title || "",
          location: "",
          budgetRange: "",
          message: "",
        });
      }
    } catch {
      setSubmitMessage({
        type: "error",
        text: "Koneksi terganggu. Silakan coba lagi atau hubungi lewat WhatsApp.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `Halo ${settings.companyName}, saya ingin konsultasi mengenai desain interior.`
  )}`;

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1C1A17]">
      <Navbar companyName={settings.companyName} whatsapp={settings.whatsapp} />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#1C1A17]/12 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#635D55]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8B6642]" />
              {settings.heroEyebrow}
            </p>
            <h1 className="font-editorial mt-6 text-4xl leading-[1.08] font-medium tracking-tight text-[#1C1A17] sm:text-5xl lg:text-[3.6rem]">
              {settings.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#57514A]">
              {settings.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#kontak"
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1A17] px-6 py-3.5 text-sm font-medium text-[#F8F6F1] transition-colors hover:bg-[#8B6642]"
              >
                {settings.heroCtaText}
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/preview"
                className="inline-flex items-center gap-2 rounded-full border border-[#1C1A17]/18 bg-white px-6 py-3.5 text-sm font-medium text-[#1C1A17] transition-all hover:border-[#8B6642] hover:text-[#8B6642]"
              >
                <Box className="h-4 w-4" />
                Cek Preview 3D Order
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#1C1A17]/10 pt-8">
              <div>
                <p className="font-editorial text-3xl font-semibold text-[#1C1A17]">
                  {settings.stat1Value}
                </p>
                <p className="mt-1 text-xs text-[#635D55]">{settings.stat1Label}</p>
              </div>
              <div>
                <p className="font-editorial text-3xl font-semibold text-[#1C1A17]">
                  {settings.stat2Value}
                </p>
                <p className="mt-1 text-xs text-[#635D55]">{settings.stat2Label}</p>
              </div>
              <div>
                <p className="font-editorial text-3xl font-semibold text-[#1C1A17]">
                  {settings.stat3Value}
                </p>
                <p className="mt-1 text-xs text-[#635D55]">{settings.stat3Label}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#1C1A17]/8 bg-[#EFECE4] shadow-xl shadow-[#1C1A17]/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.heroImageUrl}
                alt={settings.companyName}
                className="aspect-[4/3] w-full object-cover lg:aspect-[16/13]"
              />
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-2xl bg-[#1C1A17]/80 px-4 py-3 text-xs text-[#F8F6F1] backdrop-blur-md">
                <div>
                  <p className="font-medium">{settings.tagline}</p>
                  <p className="text-[#D6CFC4]">{settings.city}</p>
                </div>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F6F1] px-3.5 py-1.5 font-medium text-[#1C1A17] transition-colors hover:bg-[#E7DFD1]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="layanan" className="border-t border-[#1C1A17]/8 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#8B6642] uppercase">
                Layanan Kami
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium sm:text-4xl">
                Dikerjakan sesuai kebutuhan ruang Anda.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#635D55]">
              {settings.shortDescription}
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {services.map((service) => (
              <article
                key={service.id}
                className="group overflow-hidden rounded-3xl border border-[#1C1A17]/8 bg-white transition-all hover:shadow-lg hover:shadow-[#1C1A17]/5"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#EFECE4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 sm:p-7">
                  <h3 className="text-xl font-semibold text-[#1C1A17]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#57514A]">
                    {service.summary}
                  </p>
                  {service.featuresList.length > 0 && (
                    <ul className="mt-5 grid gap-2 border-t border-[#1C1A17]/8 pt-4 sm:grid-cols-2">
                      {service.featuresList.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[#4A453E]"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8B6642]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PORTFOLIO */}
      <section
        id="portofolio"
        className="border-t border-[#1C1A17]/8 bg-[#F2EFE8] py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#8B6642] uppercase">
                Portofolio Pilihan
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium sm:text-4xl">
                Ruang yang telah kami wujudkan.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? "bg-[#1C1A17] text-[#F8F6F1]"
                      : "border border-[#1C1A17]/12 bg-white text-[#57514A] hover:border-[#1C1A17]/30"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveProject(project)}
                className="group overflow-hidden rounded-3xl border border-[#1C1A17]/8 bg-white text-left transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#1C1A17]/5"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EFECE4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.coverImageUrl}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3.5 left-3.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#1C1A17] backdrop-blur-sm">
                    {project.category}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-[#1C1A17] group-hover:text-[#8B6642]">
                      {project.title}
                    </h3>
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642] opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="mt-1 text-xs text-[#746D64]">
                    {project.location} · {project.year}
                    {project.areaSqm ? ` · ${project.areaSqm}` : ""}
                  </p>
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#57514A]">
                    {project.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3D ORDER PREVIEW SPOTLIGHT */}
      <section className="bg-[#1C1A17] py-20 text-[#F8F6F1]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#D4B08C] uppercase">
              <Box className="h-4 w-4" />
              Portal Preview 3D Klien
            </p>
            <h2 className="font-editorial mt-3 text-3xl font-medium sm:text-4xl">
              Lihat desain 3D proyek Anda langsung sebelum diproduksi.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#C7C0B6]">
              Setiap klien Bily Interior mendapatkan kode order khusus untuk
              memutar, memperbesar, dan memeriksa model 3D (STL/STEP/CAD)
              langsung dari browser—lengkap dengan progres pengerjaan dan kolom
              persetujuan.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-4">
              {[
                { n: "01", t: "Survei & Ukur", d: "Tim datang ukur langsung ke lokasi." },
                { n: "02", t: "Model 3D", d: "Desain CAD diunggah ke kode order Anda." },
                { n: "03", t: "Review & ACC", d: "Cek 3D 360° dan kirim revisi/ACC." },
                { n: "04", t: "Produksi", d: "Pengerjaan workshop hingga terpasang rapi." },
              ].map((step) => (
                <div
                  key={step.n}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <span className="text-xs font-semibold text-[#D4B08C]">
                    {step.n}
                  </span>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {step.t}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#B5AEA4]">
                    {step.d}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/12 bg-white/5 p-6 backdrop-blur-sm sm:p-8">
              <h3 className="text-lg font-semibold text-white">
                Masukkan Kode Order Anda
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C7C0B6]">
                Contoh kode demo yang bisa langsung dicoba:{" "}
                <button
                  type="button"
                  onClick={() => setOrderCodeInput("BLY-2026-001")}
                  className="font-mono text-[#E3C4A3] underline underline-offset-2 hover:text-white"
                >
                  BLY-2026-001
                </button>
                ,{" "}
                <button
                  type="button"
                  onClick={() => setOrderCodeInput("BLY-2026-002")}
                  className="font-mono text-[#E3C4A3] underline underline-offset-2 hover:text-white"
                >
                  BLY-2026-002
                </button>
                , atau{" "}
                <button
                  type="button"
                  onClick={() => setOrderCodeInput("BLY-2026-003")}
                  className="font-mono text-[#E3C4A3] underline underline-offset-2 hover:text-white"
                >
                  BLY-2026-003
                </button>
                .
              </p>

              <form onSubmit={handleOrderCodeSubmit} className="mt-5 space-y-3">
                <input
                  type="text"
                  value={orderCodeInput}
                  onChange={(e) => setOrderCodeInput(e.target.value)}
                  placeholder="Contoh: BLY-2026-001"
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 font-mono text-sm text-white uppercase placeholder:text-[#9A938A] focus:border-[#D4B08C] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4B08C] px-5 py-3 text-sm font-semibold text-[#1C1A17] transition-colors hover:bg-[#E2C3A3]"
                >
                  Buka Preview 3D
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="tentang" className="py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#1C1A17]/8 bg-[#EFECE4]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.aboutImageUrl}
                alt="Workshop Bily Interior"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#8B6642] uppercase">
              Tentang {settings.companyName}
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium sm:text-4xl">
              {settings.aboutTitle}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#57514A] sm:text-base">
              {settings.aboutBody}
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5">
                <ShieldCheck className="h-5 w-5 text-[#8B6642]" />
                <p className="mt-3 text-sm font-semibold">Transparan Sejak Awal</p>
                <p className="mt-1 text-xs leading-relaxed text-[#635D55]">
                  Spesifikasi material, ketebalan multipleks, dan estimasi biaya
                  dijelaskan terbuka sebelum pengerjaan dimulai.
                </p>
              </div>
              <div className="rounded-2xl border border-[#1C1A17]/8 bg-white p-5">
                <MapPin className="h-5 w-5 text-[#8B6642]" />
                <p className="mt-3 text-sm font-semibold">Tim Lokal Purwokerto</p>
                <p className="mt-1 text-xs leading-relaxed text-[#635D55]">
                  Mudah dihubungi untuk survei ulang, penyesuaian lapangan, maupun
                  layanan purna jual setelah pemasangan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#1C1A17]/8 bg-[#F2EFE8] py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#8B6642] uppercase">
              Kata Klien
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium sm:text-4xl">
              Cerita dari rumah dan ruang usaha mereka.
            </h2>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#1C1A17]/8 bg-white p-6"
                >
                  <div>
                    <div className="flex gap-1 text-[#C48E48]">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#3E3933]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 border-t border-[#1C1A17]/8 pt-4">
                    <p className="text-sm font-semibold text-[#1C1A17]">
                      {t.clientName}
                    </p>
                    <p className="text-xs text-[#635D55]">
                      {t.roleOrLocation}
                      {t.projectLabel ? ` · ${t.projectLabel}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="border-t border-[#1C1A17]/8 py-20">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#8B6642] uppercase">
                Pertanyaan Umum
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium sm:text-4xl">
                Hal yang sering ditanyakan.
              </h2>
            </div>

            <div className="mt-10 divide-y divide-[#1C1A17]/10 rounded-3xl border border-[#1C1A17]/8 bg-white px-6">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm font-semibold text-[#1C1A17] sm:text-base">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#8B6642] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-[#57514A]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT & MAPS */}
      <section
        id="kontak"
        className="border-t border-[#1C1A17]/8 bg-[#F2EFE8] py-20"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#8B6642] uppercase">
              Hubungi Kami
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium sm:text-4xl">
              Ceritakan ruang yang ingin Anda tata.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#57514A]">
              Konsultasi awal gratis. Kirim pesan lewat formulir di samping atau
              langsung hubungi tim kami di Purwokerto.
            </p>

            <div className="mt-8 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                <div>
                  <p className="font-medium text-[#1C1A17]">Alamat & Area Layanan</p>
                  <p className="text-xs leading-relaxed text-[#57514A]">
                    {settings.address}
                  </p>
                  {settings.mapsLinkUrl && (
                    <a
                      href={settings.mapsLinkUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#8B6642] hover:underline"
                    >
                      Buka di Google Maps
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                <div>
                  <p className="font-medium text-[#1C1A17]">Telepon / WhatsApp</p>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#57514A] hover:text-[#8B6642]"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                <div>
                  <p className="font-medium text-[#1C1A17]">Instagram</p>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#57514A] hover:text-[#8B6642]"
                  >
                    {settings.instagramHandle}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                <div>
                  <p className="font-medium text-[#1C1A17]">Email</p>
                  <p className="text-xs text-[#57514A]">{settings.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6642]" />
                <div>
                  <p className="font-medium text-[#1C1A17]">Jam Operasional</p>
                  <p className="text-xs text-[#57514A]">{settings.workingHours}</p>
                </div>
              </div>
            </div>

            {settings.mapsEmbedUrl && (
              <div className="mt-6 overflow-hidden rounded-2xl border border-[#1C1A17]/10 bg-white">
                <iframe
                  src={settings.mapsEmbedUrl}
                  title="Lokasi Bily Interior Purwokerto"
                  className="h-48 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="rounded-3xl border border-[#1C1A17]/8 bg-white p-6 shadow-sm sm:p-8"
            >
              <h3 className="text-lg font-semibold text-[#1C1A17]">
                Formulir Konsultasi & Survei
              </h3>
              <p className="mt-1 text-xs text-[#635D55]">
                Isi singkat saja—kami akan membalas lewat WhatsApp atau telepon.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState({ ...formState, name: e.target.value })
                    }
                    placeholder="Nama Anda"
                    className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    No. WhatsApp / Telepon *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formState.phone}
                    onChange={(e) =>
                      setFormState({ ...formState, phone: e.target.value })
                    }
                    placeholder="08xx-xxxx-xxxx"
                    className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Layanan yang Diminati
                  </label>
                  <select
                    value={formState.serviceType}
                    onChange={(e) =>
                      setFormState({ ...formState, serviceType: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                    <option value="Lainnya">Lainnya / Interior Menyeluruh</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Lokasi Proyek
                  </label>
                  <input
                    type="text"
                    value={formState.location}
                    onChange={(e) =>
                      setFormState({ ...formState, location: e.target.value })
                    }
                    placeholder="Contoh: Purwokerto Timur"
                    className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) =>
                      setFormState({ ...formState, email: e.target.value })
                    }
                    placeholder="email@contoh.com"
                    className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A453E]">
                    Perkiraan Anggaran
                  </label>
                  <select
                    value={formState.budgetRange}
                    onChange={(e) =>
                      setFormState({ ...formState, budgetRange: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
                  >
                    <option value="">Belum ditentukan</option>
                    <option value="< Rp 15 Juta">&lt; Rp 15 Juta</option>
                    <option value="Rp 15 – 35 Juta">Rp 15 – 35 Juta</option>
                    <option value="Rp 35 – 75 Juta">Rp 35 – 75 Juta</option>
                    <option value="> Rp 75 Juta">&gt; Rp 75 Juta</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-medium text-[#4A453E]">
                  Ceritakan Kebutuhan Ruang Anda *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formState.message}
                  onChange={(e) =>
                    setFormState({ ...formState, message: e.target.value })
                  }
                  placeholder="Contoh: Ingin buat kitchen set bentuk L ukuran 3x2 meter dengan warna hangat..."
                  className="mt-1.5 w-full rounded-xl border border-[#1C1A17]/15 bg-[#FAF8F4] px-3.5 py-2.5 text-sm focus:border-[#8B6642] focus:bg-white focus:outline-none"
                />
              </div>

              {submitMessage && (
                <div
                  className={`mt-4 rounded-xl px-4 py-3 text-xs font-medium ${
                    submitMessage.type === "success"
                      ? "bg-[#2C3A32]/10 text-[#2C3A32]"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {submitMessage.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1A17] px-6 py-3.5 text-sm font-medium text-[#F8F6F1] transition-colors hover:bg-[#8B6642] disabled:opacity-60"
              >
                {submitting ? "Mengirim..." : "Kirim Permintaan Konsultasi"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#1C1A17]/10 bg-[#F8F6F1] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-xs text-[#635D55] sm:flex-row sm:px-8">
          <p>{settings.footerNote}</p>
          <div className="flex items-center gap-5">
            <Link href="/preview" className="hover:text-[#1C1A17]">
              Preview 3D Order
            </Link>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#1C1A17]"
            >
              {settings.instagramHandle}
            </a>
            <Link href="/admin" className="hover:text-[#1C1A17]">
              Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* PROJECT DETAIL MODAL */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1A17]/70 p-4 backdrop-blur-sm"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#EFECE4]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeProject.coverImageUrl}
                alt={activeProject.title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1C1A17] shadow hover:bg-white"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <span className="rounded-full bg-[#F2EFE8] px-3 py-1 text-xs font-medium text-[#8B6642]">
                {activeProject.category}
              </span>
              <h3 className="font-editorial mt-3 text-3xl font-medium text-[#1C1A17]">
                {activeProject.title}
              </h3>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#635D55]">
                <span>Lokasi: {activeProject.location}</span>
                <span>Tahun: {activeProject.year}</span>
                {activeProject.areaSqm && <span>Luas: {activeProject.areaSqm}</span>}
                {activeProject.clientName && (
                  <span>Klien: {activeProject.clientName}</span>
                )}
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#4A453E]">
                {activeProject.description || activeProject.summary}
              </p>
              <div className="mt-6 flex justify-end gap-3 border-t border-[#1C1A17]/8 pt-5">
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="rounded-full border border-[#1C1A17]/15 px-5 py-2 text-xs font-medium"
                >
                  Tutup
                </button>
                <a
                  href="#kontak"
                  onClick={() => setActiveProject(null)}
                  className="rounded-full bg-[#1C1A17] px-5 py-2 text-xs font-medium text-white hover:bg-[#8B6642]"
                >
                  Tanya Proyek Serupa
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
