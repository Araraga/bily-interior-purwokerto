"use client";

import { useState } from "react";
import Link from "next/link";
import { Box, Menu, X } from "lucide-react";

interface NavbarProps {
  companyName: string;
  whatsapp?: string;
}

export default function Navbar({ companyName }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1C1A17]/8 bg-[#F8F6F1]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 text-[#1C1A17]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1A17] text-xs font-semibold tracking-widest text-[#F8F6F1] transition-transform group-hover:scale-105">
            BI
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-[0.16em] uppercase">
              {companyName}
            </span>
            <span className="block text-[11px] text-[#635D55]">
              Purwokerto · Banyumas
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-[#4A453E] md:flex">
          <a href="#layanan" className="transition-colors hover:text-[#1C1A17]">
            Layanan
          </a>
          <a href="#portofolio" className="transition-colors hover:text-[#1C1A17]">
            Portofolio
          </a>
          <a href="#tentang" className="transition-colors hover:text-[#1C1A17]">
            Tentang
          </a>
          <a href="#kontak" className="transition-colors hover:text-[#1C1A17]">
            Kontak
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/preview"
            className="inline-flex items-center gap-2 rounded-full border border-[#1C1A17]/15 bg-white px-4 py-2 text-xs font-medium text-[#1C1A17] transition-all hover:border-[#8B6642] hover:text-[#8B6642]"
          >
            <Box className="h-3.5 w-3.5" />
            Preview 3D Order
          </Link>
          <a
            href="#kontak"
            className="rounded-full bg-[#1C1A17] px-5 py-2 text-xs font-medium text-[#F8F6F1] transition-colors hover:bg-[#8B6642]"
          >
            Konsultasi
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1C1A17]/15 bg-white text-[#1C1A17] md:hidden"
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#1C1A17]/8 bg-[#F8F6F1] px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4 text-sm text-[#1C1A17]">
            <a href="#layanan" onClick={() => setOpen(false)}>
              Layanan
            </a>
            <a href="#portofolio" onClick={() => setOpen(false)}>
              Portofolio
            </a>
            <a href="#tentang" onClick={() => setOpen(false)}>
              Tentang
            </a>
            <a href="#kontak" onClick={() => setOpen(false)}>
              Kontak
            </a>
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href="/preview"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#1C1A17]/20 bg-white px-4 py-2.5 text-xs font-medium"
              >
                <Box className="h-4 w-4" />
                Preview 3D Order
              </Link>
              <a
                href="#kontak"
                onClick={() => setOpen(false)}
                className="rounded-full bg-[#1C1A17] px-4 py-2.5 text-center text-xs font-medium text-[#F8F6F1]"
              >
                Mulai Konsultasi
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
