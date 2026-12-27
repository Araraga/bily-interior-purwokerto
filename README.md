# Bily Interior Purwokerto — Company Profile, Admin CMS & 3D CAD Client Preview

Website *company profile* full-stack untuk **Bily Interior** (Purwokerto & Banyumas, Jawa Tengah), dilengkapi **Admin CMS** menyeluruh (seluruh teks, foto, layanan, portofolio, testimoni, FAQ, dan kontak dapat diedit) serta **Portal Preview 3D Klien berbasis Kode Order** yang mendukung impor berkas 3D CAD (`.stl`, `.step`, `.stp`, `.obj`, `.glb`, `.gltf`).

---

## Daftar Isi

1. [Gambaran Umum & Fitur Utama](#1-gambaran-umum--fitur-utama)
2. [Tech Stack & Versi Pustaka](#2-tech-stack--versi-pustaka)
3. [Struktur Direktori Proyek](#3-struktur-direktori-proyek)
4. [Arsitektur Komponen UI](#4-arsitektur-komponen-ui)
5. [Skema Database (Prisma + SQLite)](#5-skema-database-prisma--sqlite)
6. [Daftar Lengkap API Endpoints](#6-daftar-lengkap-api-endpoints)
7. [Sistem 3D CAD Viewer & Kode Order](#7-sistem-3d-cad-viewer--kode-order)
8. [Arsitektur Keamanan](#8-arsitektur-keamanan)
9. [Panduan Instalasi & Menjalankan Proyek](#9-panduan-instalasi--menjalankan-proyek)
10. [Akun Admin Default & Kode Order Demo](#10-akun-admin-default--kode-order-demo)
11. [Pengujian (Automated Test Suite)](#11-pengujian-automated-test-suite)
12. [Catatan Deployment Produksi](#12-catatan-deployment-produksi)

---

## 1. Gambaran Umum & Fitur Utama

### A. Halaman Publik (`/` — Company Profile)
- **Desain Arsitektural Minimalis:** Menggunakan palet hangat (*stone linen* `#F8F6F1`, *charcoal espresso* `#1C1A17`, *oak bronze* `#8B6642`) dengan tipografi editorial (`Cormorant Garamond`) dipadukan *sans-serif* modern (`Plus Jakarta Sans`).
- **Bagian Lengkap & Dinamis (100% dari Database):**
  - **Navbar Sticky:** Navigasi halus, tombol cepat menuju Portal Preview 3D, dan CTA Konsultasi (responsif desktop & mobile).
  - **Hero Section:** Eyebrow, headline, subheadline, CTA, 3 statistik utama, foto arsitektural, dan shortcut WhatsApp.
  - **Layanan Kami:** Grid kartu layanan (Kitchen Set, Interior Kamar & Wardrobe, Ruang Usaha/Kantor, Gorden & Wallpaper) lengkap dengan daftar keunggulan.
  - **Portofolio Pilihan:** Filter kategori dinamis (`Semua`, `Hunian`, `Kitchen Set`, `Kamar Tidur`, `Komersial`, `Dekorasi`) + modal detail proyek.
  - **Spotlight Preview 3D & Alur Kerja:** Penjelasan 4 tahap kerja (Survei → Model 3D → Review & ACC → Produksi) beserta kotak input langsung untuk membuka kode order 3D.
  - **Tentang Kami:** Cerita workshop, foto studio, dan nilai kerja.
  - **Testimoni Klien & FAQ Accordion:** Ulasan berbintang dan daftar tanya-jawab interaktif.
  - **Kontak, Google Maps & Formulir Konsultasi:** Formulir konsultasi publik yang langsung masuk ke panel Admin + embed peta Purwokerto/Banyumas + tautan langsung WhatsApp & Instagram (`@bily_interior`).

### B. Portal Preview 3D Klien (`/preview` & `/preview/[code]`)
- Klien cukup memasukkan **Kode Order** (contoh: `BLY-2026-001`) atau membuka tautan langsung dari tim Bily Interior.
- **Interactive 3D CAD Viewport:** Putar 360°, zoom, pan, mode tampilan (*Solid*, *Wireframe*, *X-Ray*), preset pencahayaan (*Hangat*, *Terang*, *Gelap*), *Auto-Rotate*, *Reset Camera*, *Fullscreen*, serta pembacaan dimensi model & jumlah segitiga otomatis.
- **Pelacakan Progres & Spesifikasi:** Stepper 5 tahap (`Desain 3D` → `Revisi` → `Produksi` → `Instalasi` → `Selesai`), bar persentase progres, dimensi, spesifikasi material, estimasi selesai, catatan desainer, dan tombol unduh file 3D asli.
- **Persetujuan & Catatan Revisi Klien:** Klien dapat langsung klik **Setujui Desain** atau **Minta Revisi** beserta catatan yang otomatis tersimpan dan tampil di Admin Panel.

### C. Modul Admin CMS (`/admin` & `/admin/login`)
- **Ringkasan (Overview):** Statistik jumlah proyek 3D, proyek menunggu review/revisi, pesan konsultasi baru, portofolio, dan layanan aktif.
- **Proyek 3D & Kode Order:** Impor/upload file `.stl`, `.step`, `.stp`, `.obj`, `.glb`, `.gltf`, preview 3D langsung di dalam modal admin, kode order otomatis atau kustom, salin link preview 1-klik, kontrol publikasi (*Published/Draft*), serta pemantauan catatan revisi klien.
- **Pengaturan Situs:** Edit seluruh teks hero, profil perusahaan, statistik, unggah/ganti foto hero & studio, alamat, nomor telepon/WhatsApp, email, Instagram, jam operasional, embed Google Maps, dan footer.
- **Kelola Layanan & Portofolio:** CRUD penuh + unggah gambar langsung.
- **Kelola Testimoni & FAQ:** Tambah dan hapus testimoni serta FAQ secara instan.
- **Pesan & Konsultasi Masuk:** Pantau permintaan konsultasi dari website, ubah status (`Baru` / `Dihubungi` / `Selesai`), dan tombol balas cepat ke WhatsApp.
- **Keamanan Akun:** Ganti password admin dengan validasi password lama.

---

## 2. Tech Stack & Versi Pustaka

| Lapisan | Teknologi | Versi | Fungsi |
| :--- | :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js (App Router) | `15.5.31` | SSR, routing publik/admin, REST API Routes |
| **UI Library** | React & React DOM | `19.1.0` | Antarmuka interaktif berbasis komponen |
| **Bahasa** | TypeScript | `5.x` | *Type safety* menyeluruh frontend & backend |
| **Styling** | Tailwind CSS (`@tailwindcss/postcss`) | `4.x` | Utility-first styling & responsivitas |
| **Ikon UI** | Lucide React | `1.96.0` | Ikon minimalis konsisten |
| **ORM & Database** | Prisma ORM + SQLite | `6.19.3` | Skema relasional, query ter-ketik, database lokal cepat |
| **3D Rendering** | Three.js (`three`, `@types/three`) | `0.188.0` | WebGL viewport, `OrbitControls`, `STLLoader`, `OBJLoader`, `GLTFLoader` |
| **STEP CAD Engine** | `occt-import-js` (OpenCASCADE WASM) | `0.0.23` | Parsing berkas CAD `.step` / `.stp` langsung di browser tanpa CDN |
| **Validasi Data** | Zod | `4.6.7` | Validasi ketat seluruh payload API |
| **Autentikasi** | `bcryptjs` + Node `crypto` (HMAC-SHA256) | `3.0.3` | Hashing password & *signed HttpOnly session cookie* |
| **Script Runner** | `tsx` | `4.23.16` | Menjalankan seeding database & skrip pengujian TypeScript |

---

## 3. Struktur Direktori Proyek

```text
billyinterior/
├── prisma/
│   ├── schema.prisma               # Definisi 8 model database SQLite
│   ├── seed.ts                     # Data dummy Bily Interior + akun admin + 3 order 3D demo
│   ├── generate-sample-models.ts   # Generator file 3D demo (.stl & .step)
│   └── dev.db                      # File database SQLite (terbentuk saat db push)
├── public/
│   ├── images/                     # 6 aset foto arsitektural interior (.jpg)
│   │   ├── hero-living.jpg
│   │   ├── service-kitchen.jpg
│   │   ├── service-bedroom.jpg
│   │   ├── service-commercial.jpg
│   │   ├── service-decor.jpg
│   │   └── about-studio.jpg
│   └── wasm/                       # Aset lokal OpenCASCADE WASM (offline-ready)
│       ├── occt-import-js.js
│       └── occt-import-js.wasm
├── storage/
│   └── uploads/
│       ├── images/                 # Foto yang diunggah lewat Admin CMS
│       └── models/                 # File 3D (.stl/.step/.obj/.glb) yang diunggah lewat Admin
├── scripts/
│   └── test-all.ts                 # Automated end-to-end & security test suite
├── src/
│   ├── lib/
│   │   ├── prisma.ts               # Singleton PrismaClient
│   │   ├── auth.ts                 # Sign/verify HMAC session cookie & requireAdminApi()
│   │   └── uploads.ts              # Validasi ekstensi/ukuran & penyimpanan file aman
│   ├── components/
│   │   ├── Navbar.tsx              # Header navigasi publik responsif
│   │   ├── PublicHomeClient.tsx    # Seluruh section halaman utama + filter + modal + form
│   │   ├── CadModelViewer.tsx      # Komponen 3D CAD viewer (Three.js + OCCT WASM)
│   │   ├── OrderPreviewClient.tsx  # Halaman detail order 3D + form approval/revisi klien
│   │   └── admin/
│   │       ├── AdminDashboardClient.tsx  # Shell sidebar + tab Ringkasan
│   │       ├── AdminOrdersTab.tsx        # Modul impor 3D CAD & manajemen kode order
│   │       └── AdminContentTabs.tsx      # Tab Settings, Services, Projects, Testimoni/FAQ, Inquiries, Security
│   └── app/
│       ├── layout.tsx              # Root layout + Google Fonts (Plus Jakarta Sans & Cormorant Garamond)
│       ├── globals.css             # Konfigurasi Tailwind v4 & base style
│       ├── page.tsx                # Server Component halaman utama (fetch DB langsung)
│       ├── preview/
│       │   ├── page.tsx            # Halaman input kode order klien
│       │   └── [code]/page.tsx     # Server Component lookup kode order -> OrderPreviewClient
│       ├── admin/
│       │   ├── page.tsx            # Server Component dengan auth guard -> AdminDashboardClient
│       │   └── login/page.tsx      # Halaman login Admin
│       └── api/
│           ├── auth/               # login, logout, me, password
│           ├── public/             # site, inquiries, preview/[code], preview/[code]/feedback
│           ├── uploads/[...path]/  # Static file serving aman dari storage/uploads/
│           └── admin/              # overview, settings, upload, orders, services, projects, testimonials, faqs, inquiries
├── next.config.ts                  # Konfigurasi Next.js & security response headers
├── .env                            # DATABASE_URL & AUTH_SECRET
└── package.json
```

---

## 4. Arsitektur Komponen UI

| Komponen | Lokasi | Peran & Kemampuan |
| :--- | :--- | :--- |
| `Navbar` | `src/components/Navbar.tsx` | Sticky header dengan menu mobile, tautan anchor section, dan tombol akses cepat ke `/preview`. |
| `PublicHomeClient` | `src/components/PublicHomeClient.tsx` | Merender seluruh company profile interaktif: filter kategori portofolio, modal detail proyek, form lookup kode order 3D, accordion FAQ, dan form konsultasi live ke API. |
| `CadModelViewer` | `src/components/CadModelViewer.tsx` | Viewer WebGL Three.js client-side (`ssr: false`). Memuat `.stl`, `.step`/`.stp` (via `/wasm/occt-import-js.js`), `.obj`, dan `.glb`/`.gltf`. Otomatis menormalkan skala & posisi model di atas grid studio, menghitung dimensi bounding box & jumlah segitiga, serta menyediakan toolbar mode tampilan & pencahayaan. |
| `OrderPreviewClient` | `src/components/OrderPreviewClient.tsx` | Antarmuka klien untuk melihat model 3D, stepper status proyek, detail material/dimensi, tombol unduh berkas CAD, tautan WhatsApp desainer, dan formulir persetujuan/revisi. |
| `AdminDashboardClient` | `src/components/admin/AdminDashboardClient.tsx` | Layout dashboard dengan sidebar gelap konsisten, badge notifikasi pesan baru & proyek menunggu review, serta tab overview statistik. |
| `AdminOrdersTab` | `src/components/admin/AdminOrdersTab.tsx` | Manajemen Proyek 3D & Kode Order: daftar proyek, tombol salin link preview, modal tambah/edit dengan file uploader CAD dan live inline `CadModelViewer`. |
| `AdminContentTabs` | `src/components/admin/AdminContentTabs.tsx` | Kumpulan 6 modul CMS: `AdminSettingsTab`, `AdminServicesTab`, `AdminProjectsTab`, `AdminTestimonialsFaqTab`, `AdminInquiriesTab`, dan `AdminSecurityTab`. |

---

## 5. Skema Database (Prisma + SQLite)

Didefinisikan pada `prisma/schema.prisma`:

1. **`AdminUser`**: Menyimpan kredensial admin (`email`, `name`, `passwordHash` bcrypt).
2. **`SiteSetting`**: Singleton (`id = 1`) untuk seluruh identitas perusahaan, teks hero, foto hero & studio, 3 statistik, alamat, telepon/WhatsApp, email, Instagram, jam operasional, Google Maps embed & link, serta footer.
3. **`Service`**: Daftar layanan interior (`title`, `slug`, `summary`, `description`, `features` JSON array, `imageUrl`, `sortOrder`, `isActive`).
4. **`PortfolioProject`**: Daftar proyek portofolio (`title`, `slug`, `category`, `location`, `year`, `areaSqm`, `clientName`, `summary`, `description`, `coverImageUrl`, `galleryJson`, `featured`, `sortOrder`).
5. **`Testimonial`**: Ulasan klien (`clientName`, `roleOrLocation`, `quote`, `rating`, `projectLabel`, `isActive`, `sortOrder`).
6. **`FaqItem`**: Daftar pertanyaan umum (`question`, `answer`, `sortOrder`, `isActive`).
7. **`OrderPreview`**: Data proyek 3D klien (`orderCode` unik, `projectTitle`, `clientName`, `clientPhone`, `roomType`, `status`, `progress`, `modelFileUrl`, `modelFileName`, `modelFormat`, `modelFileSize`, `dimensionsText`, `materialsText`, `designerNotes`, `estimatedCompletion`, `clientApprovalStatus`, `clientFeedback`, `clientFeedbackAt`, `isPublished`).
8. **`ContactInquiry`**: Pesan masuk dari formulir konsultasi publik (`name`, `phone`, `email`, `serviceType`, `location`, `budgetRange`, `message`, `status`, `adminNotes`).

---

## 6. Daftar Lengkap API Endpoints

### Autentikasi (`/api/auth/*`)
| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Publik | Verifikasi email & password, set cookie `bily_admin_session` (`HttpOnly`) |
| `POST` | `/api/auth/logout` | Publik | Menghapus cookie sesi admin |
| `GET` | `/api/auth/me` | Admin | Mengembalikan profil admin yang sedang login |
| `POST` | `/api/auth/password` | Admin | Mengganti password admin (verifikasi password lama) |

### Publik (`/api/public/*` & `/api/uploads/*`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/public/site` | Mengambil seluruh data situs (settings, layanan aktif, portofolio, testimoni, FAQ) |
| `POST` | `/api/public/inquiries` | Mengirim permintaan konsultasi baru (divalidasi Zod) |
| `GET` | `/api/public/preview/[code]` | Mencari data proyek 3D berdasarkan `orderCode` (hanya yang `isPublished: true`) |
| `POST` | `/api/public/preview/[code]/feedback` | Mengirim persetujuan (`Disetujui`) atau permintaan revisi (`Minta Revisi`) + catatan klien |
| `GET` | `/api/uploads/[...path]` | Menyajikan file gambar & model 3D dari `storage/uploads/` secara aman |

### Admin CMS (`/api/admin/*` — Seluruhnya Wajib Login)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/admin/overview` | Statistik dashboard, 5 proyek 3D terbaru, 5 konsultasi terbaru |
| `GET`, `PUT` | `/api/admin/settings` | Baca & perbarui `SiteSetting` |
| `POST` | `/api/admin/upload` | Upload gambar (`kind=images`) atau file 3D (`kind=models`) |
| `GET`, `POST` | `/api/admin/orders` | Daftar & buat proyek 3D baru dengan kode order |
| `PUT`, `DELETE` | `/api/admin/orders/[id]` | Edit & hapus proyek 3D |
| `GET`, `POST` | `/api/admin/services` | Daftar & tambah layanan |
| `PUT`, `DELETE` | `/api/admin/services/[id]` | Edit & hapus layanan |
| `GET`, `POST` | `/api/admin/projects` | Daftar & tambah portofolio |
| `PUT`, `DELETE` | `/api/admin/projects/[id]` | Edit & hapus portofolio |
| `GET`, `POST` | `/api/admin/testimonials` | Daftar & tambah testimoni |
| `PUT`, `DELETE` | `/api/admin/testimonials/[id]` | Edit & hapus testimoni |
| `GET`, `POST` | `/api/admin/faqs` | Daftar & tambah FAQ |
| `PUT`, `DELETE` | `/api/admin/faqs/[id]` | Edit & hapus FAQ |
| `GET` | `/api/admin/inquiries` | Daftar seluruh pesan konsultasi |
| `PUT`, `DELETE` | `/api/admin/inquiries/[id]` | Perbarui status/catatan admin atau hapus pesan |

---

## 7. Sistem 3D CAD Viewer & Kode Order

- **Format Didukung:**
  - `.stl` (Binary & ASCII STL via `STLLoader`)
  - `.step` / `.stp` (ISO-10303-21 AP214/AP203 via `occt-import-js` WebAssembly lokal di `public/wasm/`)
  - `.obj` (Wavefront OBJ via `OBJLoader`)
  - `.glb` / `.gltf` (glTF 2.0 via `GLTFLoader`)
- **Batas Ukuran Upload:** Maksimal **50 MB** untuk file 3D, dan **10 MB** untuk gambar (`.jpg`, `.jpeg`, `.png`, `.webp`).
- **Penyimpanan Dinamis:** Seluruh unggahan disimpan di `storage/uploads/` dan dilayani melalui `/api/uploads/[...path]`, sehingga file yang baru diunggah oleh admin langsung tampil bahkan pada mode *production build* (`next start`) tanpa perlu rebuild.

---

## 8. Arsitektur Keamanan

1. **Password Hashing:** Menggunakan `bcryptjs` (cost factor `12`).
2. **Session Management:** Cookie `bily_admin_session` berstatus `HttpOnly`, `SameSite=Lax`, bertanda tangan `HMAC-SHA256`, diverifikasi menggunakan `crypto.timingSafeEqual` untuk mencegah *timing attack*, dan divalidasi ulang ke tabel `AdminUser`.
3. **Server-Side Route Guard:** Halaman `/admin` melakukan pengecekan sesi di server (redirect ke `/admin/login` jika tidak sah), dan seluruh endpoint `/api/admin/*` memverifikasi `requireAdminApi()` sebelum mengeksekusi aksi apa pun (mengembalikan HTTP `401`).
4. **Validasi Input Ketat:** Seluruh payload `POST`/`PUT` divalidasi menggunakan skema `zod`.
5. **Keamanan Upload & File Serving:**
   - Allowlist ekstensi ketat (menolak `.html`, `.js`, `.exe`, dll.).
   - Penamaan ulang file dengan token acak hex agar tidak menimpa atau dieksekusi.
   - Proteksi *path traversal* pada `/api/uploads/[...path]` dengan memverifikasi `path.resolve(...)` berada di dalam direktori `storage/uploads/`.
6. **HTTP Security Headers (`next.config.ts`):** `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.

---

## 9. Panduan Instalasi & Menjalankan Proyek

### Prasyarat
- **Node.js** v20+ (diuji pada Node v23.11.0)
- **npm** v10+

### Langkah Setup dari Awal

```bash
# 1. Masuk ke folder proyek & install dependensi
npm install

# 2. Pastikan file WASM STEP tersedia di public/wasm/
# (Sudah otomatis tersalin di proyek ini; jika perlu salin ulang:)
# Windows PowerShell:
Copy-Item node_modules\occt-import-js\dist\occt-import-js.wasm public\wasm\ -Force
Copy-Item node_modules\occt-import-js\dist\occt-import-js.js public\wasm\ -Force

# 3. Generate Prisma Client, buat tabel SQLite, dan isi data awal + model 3D demo
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 4. Jalankan mode pengembangan (development)
npm run dev
```

Atau jalankan mode **produksi**:

```bash
npm run build
npm run start
```

Buka di browser: `http://localhost:3000`

---

## 10. Akun Admin Default & Kode Order Demo

### Login Admin (`/admin/login`)
- **Email:** `admin@bilyinterior.id`
- **Password:** `BilyAdmin2026!`
- *(Segera ubah password di tab **Keamanan** saat dipakai di server produksi.)*

### Kode Order Demo (`/preview`)
| Kode Order | Proyek | Format 3D | Status Awal |
| :--- | :--- | :---: | :--- |
| `BLY-2026-001` | Kitchen Set L-Shape & Island — Griya Satria | `.stl` | Desain 3D (Menunggu Review) |
| `BLY-2026-002` | Built-in Wardrobe & Rak Pajang — Grendeng | `.stl` | Produksi (Disetujui) |
| `BLY-2026-003` | Credenza TV Custom — Arcawinangun | `.step` | Desain 3D (Menunggu Review) |

---

## 11. Pengujian (Automated Test Suite)

Skrip pengujian otomatis tersedia di `scripts/test-all.ts`. Pastikan server sedang berjalan di port `3000`, lalu jalankan:

```bash
npx tsx scripts/test-all.ts
```

Skenario yang diuji secara otomatis:
- Ketersediaan seluruh halaman SSR publik (`/`, `/preview`, `/preview/[code]`, `/admin/login`).
- Proteksi autentikasi pada `/admin` (redirect 307) dan seluruh `/api/admin/*` (401).
- Proteksi *path traversal* pada endpoint `/api/uploads/[...path]`.
- Penolakan kredensial salah dan verifikasi cookie `HttpOnly` saat login benar.
- Penolakan upload ekstensi tidak diizinkan (misal `.html`).
- Alur penuh 3D CAD: Upload `.stl` → buat proyek dengan kode order → lookup publik → unduh model → kirim persetujuan klien → hapus data uji.
- Alur penuh formulir konsultasi: submit publik → ubah status di admin → hapus data uji.
- Validasi file `.step` ISO-10303-21 pada kode order demo `BLY-2026-003`.

---

## 12. Catatan Deployment Produksi

Sebelum men-deploy ke VPS / server produksi:
1. Ubah `AUTH_SECRET` di `.env` menjadi string acak panjang minimal 32 karakter (misal hasil `openssl rand -hex 32`).
2. Ganti password admin default melalui tab **Keamanan** di `/admin`.
3. Pastikan direktori `prisma/` (untuk `dev.db`) dan `storage/uploads/` bersifat *persistent* dan rutin di-backup.
4. Untuk trafik lebih besar, `datasource db` di `prisma/schema.prisma` dapat dengan mudah dipindahkan dari `sqlite` ke `postgresql` tanpa mengubah logika aplikasi.
