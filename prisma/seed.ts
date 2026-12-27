import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ensureSampleModels } from "./generate-sample-models";

const prisma = new PrismaClient();

async function main() {
  const models = ensureSampleModels();

  // 1. Default Admin User (admin@bilyinterior.id / BilyAdmin2026!)
  const passwordHash = await bcrypt.hash("BilyAdmin2026!", 12);
  await prisma.adminUser.upsert({
    where: { email: "admin@bilyinterior.id" },
    update: {},
    create: {
      email: "admin@bilyinterior.id",
      name: "Admin Bily Interior",
      passwordHash,
    },
  });

  // 2. Site Settings (100% editable via Admin)
  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: "Bily Interior",
      tagline: "Desain Interior & Furniture Custom Purwokerto",
      shortDescription:
        "Merancang dan mengerjakan interior hunian, ruang usaha, kitchen set, hingga gorden & wallpaper dengan pengerjaan rapi dan transparan di Purwokerto & Banyumas.",
      heroEyebrow: "Studio Interior · Purwokerto & Banyumas",
      heroTitle: "Ruang yang tenang, rapi, dan dibuat sesuai cara Anda tinggal.",
      heroSubtitle:
        "Dari desain 3D sampai pemasangan akhir—kami bantu wujudkan kitchen set, furniture custom, gorden, dan interior menyeluruh tanpa ribet.",
      heroCtaText: "Mulai Konsultasi",
      heroImageUrl: "/images/hero-living.jpg",
      aboutTitle: "Dikerjakan langsung oleh tim workshop, bukan sekadar gambar.",
      aboutBody:
        "Berbasis di wilayah Banyumas dan melayani Purwokerto sekitarnya, Bily Interior menggabungkan perencanaan ruang yang fungsional dengan detail pengerjaan yang presisi. Setiap proyek dimulai dari survei langsung, pratinjau desain 3D yang bisa Anda cek kapan saja lewat kode order, hingga instalasi bersih di lokasi.",
      aboutImageUrl: "/images/about-studio.jpg",
      stat1Value: "180+",
      stat1Label: "Ruang & Hunian Terwujud",
      stat2Value: "100%",
      stat2Label: "Custom Sesuai Ukuran Ruang",
      stat3Value: "1 Thn",
      stat3Label: "Garansi Pemasangan & Hardware",
      address:
        "Jl. Raya Purwokerto – Wangon (Panggang, Kec. Wangon), Kab. Banyumas, Jawa Tengah — Melayani seluruh Purwokerto & Barlingmascakeb",
      city: "Purwokerto, Jawa Tengah",
      phone: "0896-6646-0037",
      whatsapp: "6289666460037",
      email: "halo@bilyinterior.id",
      instagramHandle: "@bily_interior",
      instagramUrl: "https://instagram.com/bily_interior",
      workingHours: "Senin – Sabtu, 08.30 – 17.00 WIB",
      mapsEmbedUrl:
        "https://www.google.com/maps?q=Purwokerto,+Banyumas,+Jawa+Tengah&output=embed",
      mapsLinkUrl:
        "https://www.google.com/maps/search/?api=1&query=Bily+Interior+Purwokerto+Banyumas",
      footerNote:
        "© 2026 Bily Interior Purwokerto. Dirancang dengan tenang untuk ruang yang nyaman.",
    },
  });

  // 3. Services
  const services = [
    {
      title: "Kitchen Set & Pantry Custom",
      slug: "kitchen-set-custom",
      summary:
        "Dapur fungsional dengan alur kerja nyaman, material tahan lembap, dan finishing HPL atau duco yang mudah dibersihkan.",
      description:
        "Kami ukur langsung kondisi dapur Anda agar setiap sudut termanfaatkan optimal—mulai dari kabinet atas-bawah, rak sudut, hingga pencahayaan bawah kabinet.",
      features: JSON.stringify([
        "Multipleks meranti / PVC board anti rayap",
        "Engsel & rel laci soft-close",
        "Top table granit, marmer, atau quartz",
        "Desain 3D interaktif sebelum produksi",
      ]),
      imageUrl: "/images/service-kitchen.jpg",
      sortOrder: 1,
    },
    {
      title: "Interior Kamar & Wardrobe",
      slug: "interior-kamar-wardrobe",
      summary:
        "Kamar tidur yang lega dan menenangkan dengan lemari built-in plafon penuh, headboard custom, serta meja rias terintegrasi.",
      description:
        "Penataan ruang istirahat yang proporsional dengan pencahayaan hangat tidak langsung dan penyimpanan tersembunyi agar kamar selalu terlihat rapi.",
      features: JSON.stringify([
        "Wardrobe floor-to-ceiling hemat ruang",
        "Pintu swing, sliding, atau kaca fluted",
        "Pencahayaan LED strip sensor otomatis",
        "Penyesuaian tata letak & sirkulasi udara",
      ]),
      imageUrl: "/images/service-bedroom.jpg",
      sortOrder: 2,
    },
    {
      title: "Interior Ruang Usaha & Kantor",
      slug: "interior-komersial-kantor",
      summary:
        "Ruang kafe, klinik, toko, dan kantor di Purwokerto yang memperkuat karakter merek sekaligus nyaman bagi pengunjung.",
      description:
        "Perancangan menyeluruh mulai dari zoning, meja kasir/resepsionis custom, rak display, hingga tata lampu yang mendukung pengalaman pelanggan.",
      features: JSON.stringify([
        "Desain sesuai identitas visual brand",
        "Material kuat untuk trafik pengunjung tinggi",
        "Jadwal pengerjaan terukur agar cepat buka",
        "Koordinasi ME & pencahayaan ruang",
      ]),
      imageUrl: "/images/service-commercial.jpg",
      sortOrder: 3,
    },
    {
      title: "Gorden, Wallpaper & Wall Panel",
      slug: "gorden-wallpaper-dekorasi",
      summary:
        "Sentuhan akhir yang langsung mengubah suasana ruangan: gorden blackout/sheer custom, wallpaper bertekstur, dan wall moulding.",
      description:
        "Pilihan kain dan motif terpilih dengan pengukuran presisi di lokasi serta pemasangan rapi oleh teknisi kami sendiri.",
      features: JSON.stringify([
        "Gorden model S-fold / wave & blackout",
        "Wallpaper vinyl & linen tekstur modern",
        "Wall panel WPC, kayu slat, & moulding",
        "Bawa katalog sampel langsung ke rumah",
      ]),
      imageUrl: "/images/service-decor.jpg",
      sortOrder: 4,
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
  }

  // 4. Portfolio Projects
  const projects = [
    {
      title: "Rumah Keluarga Arcawinangun",
      slug: "rumah-keluarga-arcawinangun",
      category: "Hunian",
      location: "Arcawinangun, Purwokerto Timur",
      year: "2026",
      areaSqm: "64 m²",
      clientName: "Keluarga Bpk. Hendra",
      summary:
        "Penataan ruang tamu, ruang makan, dan panel dinding kayu oak dengan palet hangat yang menyatu dengan cahaya alami.",
      description:
        "Klien menginginkan ruang berkumpul yang terbuka dan mudah dirawat. Kami merancang panel kisi-kisi kayu oak, backdrop TV minimalis dengan penyimpanan tersembunyi, serta gorden sheer penuh hingga plafon.",
      coverImageUrl: "/images/hero-living.jpg",
      galleryJson: JSON.stringify([
        "/images/hero-living.jpg",
        "/images/service-decor.jpg",
      ]),
      featured: true,
      sortOrder: 1,
    },
    {
      title: "Kitchen Set L-Shape Griya Satria",
      slug: "kitchen-set-griya-satria",
      category: "Kitchen Set",
      location: "Griya Satria, Purwokerto",
      year: "2026",
      areaSqm: "14 m²",
      clientName: "Ibu Nadia & Keluarga",
      summary:
        "Dapur bersih bentuk L dengan perpaduan HPL beige matte, aksen walnut, dan meja quartz putih.",
      description:
        "Mengoptimalkan area dapur terbatas dengan kabinet atas penuh hingga plafon, kompor tanam, dan pencahayaan LED warm white di bawah kabinet untuk kenyamanan memasak setiap hari.",
      coverImageUrl: "/images/service-kitchen.jpg",
      galleryJson: JSON.stringify(["/images/service-kitchen.jpg"]),
      featured: true,
      sortOrder: 2,
    },
    {
      title: "Master Suite Purwokerto Utara",
      slug: "master-suite-purwokerto-utara",
      category: "Kamar Tidur",
      location: "Grendeng, Purwokerto Utara",
      year: "2025",
      areaSqm: "24 m²",
      clientName: "Bpk. Dimas",
      summary:
        "Kamar utama bergaya Japandi tenang dengan wardrobe kaca fluted, headboard empuk, dan gorden blackout dua lapis.",
      description:
        "Fokus utama proyek ini adalah kualitas istirahat. Warna netral hangat dipadukan dengan lampu indirect di plafon dan lemari pakaian custom yang menyatu rata dengan dinding.",
      coverImageUrl: "/images/service-bedroom.jpg",
      galleryJson: JSON.stringify(["/images/service-bedroom.jpg"]),
      featured: true,
      sortOrder: 3,
    },
    {
      title: "Kedai Kopi & Ruang Kerja Sudirman",
      slug: "kedai-kopi-sudirman",
      category: "Komersial",
      location: "Jl. Jend. Sudirman, Purwokerto",
      year: "2025",
      areaSqm: "85 m²",
      clientName: "Ruang Seduh Purwokerto",
      summary:
        "Interior kafe bernuansa hangat dengan bar lengkung berlapis slat kayu, lantai teraso, dan area duduk yang nyaman untuk bekerja.",
      description:
        "Pengerjaan total dalam 5 minggu mencakup bar kopi custom, rak display biji kopi, bench seating dengan colokan tersembunyi, serta tata pencahayaan ambient.",
      coverImageUrl: "/images/service-commercial.jpg",
      galleryJson: JSON.stringify(["/images/service-commercial.jpg"]),
      featured: true,
      sortOrder: 4,
    },
    {
      title: "Gorden & Wall Moulding Kembaran",
      slug: "gorden-wall-moulding-kembaran",
      category: "Dekorasi",
      location: "Kembaran, Banyumas",
      year: "2025",
      areaSqm: "38 m²",
      clientName: "Ibu Rina",
      summary:
        "Upgrade suasana ruang keluarga dengan gorden S-fold blackout, wallpaper tekstur linen, dan aksen wall moulding.",
      description:
        "Tanpa renovasi berat, pergantian elemen dinding dan gorden dari plafon ke lantai langsung membuat ruangan terasa lebih tinggi, teduh, dan berkelas.",
      coverImageUrl: "/images/service-decor.jpg",
      galleryJson: JSON.stringify(["/images/service-decor.jpg"]),
      featured: false,
      sortOrder: 5,
    },
  ];

  for (const p of projects) {
    await prisma.portfolioProject.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  // 5. Testimonials
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          clientName: "Ibu Nadia",
          roleOrLocation: "Griya Satria, Purwokerto",
          quote:
            "Enak banget diajak diskusi. Sebelum produksi kami bisa putar-putar desain 3D kitchen set-nya langsung dari HP pakai kode order, jadi hasil pas dipasang benar-benar sesuai bayangan.",
          rating: 5,
          projectLabel: "Kitchen Set L-Shape",
          sortOrder: 1,
        },
        {
          clientName: "Bpk. Hendra",
          roleOrLocation: "Arcawinangun, Purwokerto Timur",
          quote:
            "Pengerjaannya rapi, sambungan HPL halus, dan tim pasang sangat bersih. Tidak ada biaya tak terduga di akhir karena semua sudah jelas sejak awal.",
          rating: 5,
          projectLabel: "Interior Ruang Keluarga",
          sortOrder: 2,
        },
        {
          clientName: "Dwi Santoso",
          roleOrLocation: "Owner Kedai Kopi, Purwokerto",
          quote:
            "Tepat waktu sesuai target grand opening. Bar lengkung dan rak display-nya persis seperti desain, bahkan lebih bagus saat terkena cahaya sore.",
          rating: 5,
          projectLabel: "Interior Kafe Komersial",
          sortOrder: 3,
        },
      ],
    });
  }

  // 6. FAQ
  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "Apakah melayani survei lokasi di seluruh Purwokerto?",
          answer:
            "Ya, kami melayani survei dan pengukuran langsung ke lokasi untuk seluruh area Purwokerto, Banyumas, Purbalingga, Cilacap, hingga Banjarnegara.",
          sortOrder: 1,
        },
        {
          question: "Bagaimana cara kerja fitur Preview 3D dengan Kode Order?",
          answer:
            "Setelah survei dan tahap desain selesai, tim kami akan mengunggah model 3D proyek Anda dan mengirimkan kode order unik (contoh: BLY-2026-001). Anda cukup masukkan kode tersebut di menu Preview Order untuk melihat model 3D interaktif dari segala sudut dan mengirim catatan revisi atau persetujuan.",
          sortOrder: 2,
        },
        {
          question: "Berapa lama waktu pengerjaan kitchen set atau furniture custom?",
          answer:
            "Rata-rata 2 sampai 4 minggu sejak desain 3D disetujui, tergantung tingkat kerumitan dan volume pekerjaan. Untuk gorden dan wallpaper biasanya 3–7 hari kerja.",
          sortOrder: 3,
        },
        {
          question: "Apakah bisa menyesuaikan dengan anggaran yang tersedia?",
          answer:
            "Tentu. Kami akan merekomendasikan kombinasi material, finishing, dan hardware yang paling masuk akal dengan anggaran Anda tanpa mengorbankan kekuatan struktur.",
          sortOrder: 4,
        },
      ],
    });
  }

  // 7. Order Previews (3D CAD Client Preview Portal)
  const sampleOrders = [
    {
      orderCode: "BLY-2026-001",
      projectTitle: "Kitchen Set L-Shape & Island — Griya Satria",
      clientName: "Ibu Nadia",
      clientPhone: "0812-2700-1122",
      roomType: "Kitchen Set & Pantry",
      status: "Desain 3D",
      progress: 45,
      modelFileUrl: models.kitchen.url,
      modelFileName: models.kitchen.name,
      modelFormat: "stl",
      modelFileSize: models.kitchen.size,
      dimensionsText: "300 × 210 × 240 cm (Island 160 × 75 cm)",
      materialsText:
        "Multipleks 18mm Meranti, HPL Taco Beige Matte & Walnut, Top Table Quartz Putih, Engsel Soft-Close",
      designerNotes:
        "Revisi 1: Area kompor tanam dan sink sudah diposisikan ulang agar segitiga kerja lebih lega. Silakan putar model 3D untuk memeriksa proporsi island dan kabinet atas.",
      estimatedCompletion: "18 Januari 2027",
      clientApprovalStatus: "Menunggu Review",
      clientFeedback: "",
      isPublished: true,
    },
    {
      orderCode: "BLY-2026-002",
      projectTitle: "Built-in Wardrobe & Rak Pajang — Grendeng",
      clientName: "Bpk. Dimas",
      clientPhone: "0857-4100-3344",
      roomType: "Kamar Tidur Utama",
      status: "Produksi",
      progress: 75,
      modelFileUrl: models.wardrobe.url,
      modelFileName: models.wardrobe.name,
      modelFormat: "stl",
      modelFileSize: models.wardrobe.size,
      dimensionsText: "285 × 60 × 260 cm (Full Plafon)",
      materialsText:
        "Blockmelamine 18mm, Finishing HPL Natural Oak, Handle Brass Matte, Ambalan Display Kanan",
      designerNotes:
        "Desain sudah final dan masuk tahap pemotongan di workshop. Rak terbuka di sisi kanan sudah disesuaikan untuk dekorasi dan tas.",
      estimatedCompletion: "9 Januari 2027",
      clientApprovalStatus: "Disetujui",
      clientFeedback: "Proporsi rak kanan sudah pas, lanjut produksi ya Mas.",
      clientFeedbackAt: new Date("2026-12-22T10:30:00Z"),
      isPublished: true,
    },
    {
      orderCode: "BLY-2026-003",
      projectTitle: "Credenza TV Custom — Arcawinangun (CAD STEP)",
      clientName: "Bpk. Hendra",
      clientPhone: "0813-9100-5566",
      roomType: "Ruang Keluarga",
      status: "Desain 3D",
      progress: 35,
      modelFileUrl: models.credenza.url,
      modelFileName: models.credenza.name,
      modelFormat: "step",
      modelFileSize: models.credenza.size,
      dimensionsText: "220 × 45 × 52 cm",
      materialsText:
        "Multipleks 18mm, Veneer Oak Natural, Rangka Kaki Besi Hollow Hitam Doff",
      designerNotes:
        "File CAD format STEP presisi untuk verifikasi dimensi total credenza TV sebelum detail laci dan jalur kabel difinalisasi.",
      estimatedCompletion: "24 Januari 2027",
      clientApprovalStatus: "Menunggu Review",
      clientFeedback: "",
      isPublished: true,
    },
  ];

  for (const order of sampleOrders) {
    await prisma.orderPreview.upsert({
      where: { orderCode: order.orderCode },
      update: {},
      create: order,
    });
  }

  // 8. Sample Contact Inquiries
  const existingInquiries = await prisma.contactInquiry.count();
  if (existingInquiries === 0) {
    await prisma.contactInquiry.createMany({
      data: [
        {
          name: "Rizky Pratama",
          phone: "0812-3456-7890",
          email: "rizky.p@example.com",
          serviceType: "Kitchen Set & Pantry Custom",
          location: "Purwokerto Selatan",
          budgetRange: "Rp 20 – 35 Juta",
          message:
            "Halo Bily Interior, saya mau survei untuk kitchen set rumah baru ukuran sekitar 3 meter bentuk lurus. Bisa minggu ini?",
          status: "Baru",
        },
        {
          name: "Siti Rahmawati",
          phone: "0856-7890-1234",
          email: "",
          serviceType: "Gorden, Wallpaper & Wall Panel",
          location: "Sokaraja, Banyumas",
          budgetRange: "Rp 5 – 15 Juta",
          message:
            "Mau tanya estimasi gorden blackout ruang tamu dan 2 kamar tidur. Apakah tim bisa bawa sampel kain ke rumah?",
          status: "Dihubungi",
          adminNotes: "Sudah dijadwalkan survei hari Kamis jam 10.00 WIB.",
        },
      ],
    });
  }

  console.log("Seed completed successfully for Bily Interior Purwokerto.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
