import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Bily Interior — Desain Interior & Custom Furniture Purwokerto",
  description:
    "Studio desain interior, kitchen set custom, furniture built-in, gorden, dan wallpaper di Purwokerto & Banyumas. Dilengkapi preview desain 3D interaktif.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable} scroll-smooth`}>
      <body className="bg-[#F8F6F1] text-[#1C1A17] antialiased selection:bg-[#8B6642]/20 selection:text-[#1C1A17]">
        {children}
      </body>
    </html>
  );
}
