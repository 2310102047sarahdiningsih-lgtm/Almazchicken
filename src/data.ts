import { SalesItem, Transaction, InventoryItem, ShariaAuditTask, ShariaFinancingContract } from "./types";

// 1. Initial Halal Menu (Sales Items)
export const initialSalesItems: SalesItem[] = [
  {
    id: "m1",
    name: "Almaz Crispy Premium Syariah (Original)",
    price: 32000,
    category: "food",
    halalCertNo: "ID31110001048691122",
    isPopular: true
  },
  {
    id: "m2",
    name: "Ayam Bakar Madu Mudharabah (Khas Solo)",
    price: 38000,
    category: "food",
    halalCertNo: "ID31110001048691122",
    isPopular: true
  },
  {
    id: "m3",
    name: "Paket Bebek Goreng Berkah Almaz",
    price: 45000,
    category: "food",
    halalCertNo: "ID32120000492190823",
  },
  {
    id: "m4",
    name: "Sambal Gami Gembira Syariah",
    price: 8000,
    category: "food",
    halalCertNo: "ID33110000282191221",
  },
  {
    id: "m5",
    name: "Es Teh Manis Selasih Istiqomah",
    price: 8000,
    category: "beverage",
    halalCertNo: "ID31110003291880521",
  },
  {
    id: "m6",
    name: "Jus Kurma Susu Nabawi (Ajwa)",
    price: 18000,
    category: "beverage",
    halalCertNo: "ID31110003291880521",
    isPopular: true
  },
  {
    id: "m7",
    name: "Paket Rahmat 4 Orang (Hemat 15%)",
    price: 120000,
    category: "package",
    halalCertNo: "ID31110001048691122",
  }
];

// 2. Initial Completed Transactions
export const initialTransactions: Transaction[] = [
  {
    id: "TX-20260618-001",
    timestamp: "2026-06-18T07:15:00",
    customerName: "Ahmad Sulaiman",
    items: [
      { item: initialSalesItems[0], quantity: 2 },
      { item: initialSalesItems[5], quantity: 2 }
    ],
    totalPrice: 100000,
    paymentMethod: "Almaz Pay",
    zakatAllocation: 2500, // 2.5% of total
    purificationTax: 0,
    status: "Completed"
  },
  {
    id: "TX-20260618-002",
    timestamp: "2026-06-18T07:44:00",
    customerName: "Siti Sarah Diningsih",
    items: [
      { item: initialSalesItems[1], quantity: 3 },
      { item: initialSalesItems[4], quantity: 3 },
      { item: initialSalesItems[3], quantity: 1 }
    ],
    totalPrice: 146000,
    paymentMethod: "Syariah Bank",
    zakatAllocation: 3650,
    purificationTax: 0,
    status: "Completed"
  },
  {
    id: "TX-20260618-003",
    timestamp: "2026-06-18T08:05:00",
    customerName: "Fahmi Al-Farabi",
    items: [
      { item: initialSalesItems[6], quantity: 1 }
    ],
    totalPrice: 120000,
    paymentMethod: "Qris Syariah",
    zakatAllocation: 3000,
    purificationTax: 0,
    status: "Completed"
  },
  {
    id: "TX-20260618-004",
    timestamp: "2026-06-18T08:12:00",
    customerName: "Zainab Binti Ali",
    items: [
      { item: initialSalesItems[0], quantity: 1 },
      { item: initialSalesItems[5], quantity: 1 }
    ],
    totalPrice: 50000,
    paymentMethod: "Murabahah Cash",
    zakatAllocation: 1250,
    purificationTax: 0,
    status: "Pending"
  }
];

// 3. Initial Halal Inventory Items
export const initialInventory: InventoryItem[] = [
  {
    id: "inv1",
    name: "Ayam Segar Potong (Karkas 0.9kg)",
    stock: 245,
    unit: "ekor",
    status: "Safe",
    supplier: "CV Barokah Poultry Syariah",
    halalMUIID: "LPPOM-001038102922",
    halalMUIDate: "2028-12-15",
    isCriticalHalal: true
  },
  {
    id: "inv2",
    name: "Minyak Goreng Halal (Kolega)",
    stock: 12,
    unit: "jerigen 20L",
    status: "Low Stock",
    supplier: "PT Sinar Mas Syariah Prima",
    halalMUIID: "LPPOM-120938120392",
    halalMUIDate: "2026-07-20", // Almost expired!
    isCriticalHalal: true
  },
  {
    id: "inv3",
    name: "Bumbu Ayam Marinade Almaz (Khas)",
    stock: 80,
    unit: "kg",
    status: "Safe",
    supplier: "Almaz Central Kitchen & Formulation",
    halalMUIID: "LPPOM-001038122359",
    halalMUIDate: "2029-01-10",
    isCriticalHalal: true
  },
  {
    id: "inv4",
    name: "Kurma Ajwa Organik Madinah",
    stock: 42,
    unit: "kg",
    status: "Safe",
    supplier: "Importir Timur Tengah Berkah",
    halalMUIID: "ID00110000213920521",
    halalMUIDate: "2027-04-18",
    isCriticalHalal: false
  },
  {
    id: "inv5",
    name: "Beras Cianjur Organik",
    stock: 4,
    unit: "karung 50kg",
    status: "Low Stock",
    supplier: "Koperasi Tani Tazkia Sejahtera",
    halalMUIID: "LPPOM-011938104820",
    halalMUIDate: "2028-09-02",
    isCriticalHalal: false
  }
];

// 4. Initial Audit Syariah compliance tasks
export const initialAuditTasks: ShariaAuditTask[] = [
  {
    id: "aud1",
    category: "Supply Chain",
    task: "Verifikasi sertifikat Halal MUI semua pemasok daging ayam",
    description: "Memastikan semua Rumah Pemotongan Hewan (RPH) penyuplai mengantongi sertifikat halal MUI aktif dan menyembelih sesuai rukun syar'i.",
    isChecked: true,
    auditorRemarks: "Telah diverifikasi sesuai standar Jaminan Halal (SJH) CV Barokah.",
    updatedAt: "2026-06-15"
  },
  {
    id: "aud2",
    category: "Cooking Process",
    task: "Pemisahan wastafel cuci piring dari sisa najis berat",
    description: "Memastikan tidak ada kontaminasi silang najis pada alat makan & masak dengan SOP pemisahan tempat bilas.",
    isChecked: true,
    auditorRemarks: "SOP diimplementasikan penuh di wastafel dapur utama.",
    updatedAt: "2026-06-16"
  },
  {
    id: "aud3",
    category: "Financial & Pricing",
    task: "Siklus zakat maal otomatis dari kasir pos",
    description: "Alokasi otomatis zakat maal sebesar 2.5% dari profit bersih setiap transaksi langsung disalurkan ke akun escrow mustahik.",
    isChecked: true,
    auditorRemarks: "Sistem Auto-Zakat aktif pada integrasi Almaz Pay.",
    updatedAt: "2026-06-17"
  },
  {
    id: "aud4",
    category: "Supply Chain",
    task: "Audit berkala sertifikasi halal produk marinade impor",
    description: "Mengecek dokumen keabsahan impor dan sertifikasi halal lembaga asing mitra BPJPH.",
    isChecked: false,
    auditorRemarks: "Menunggu dokumen terbaru dari pihak eksportir kurma & rempah.",
    updatedAt: "2026-06-18"
  },
  {
    id: "aud5",
    category: "Social Responsibility",
    task: "Penyaluran dana non-halal (bila ada) ke fasilitas umum",
    description: "Bila terdapat bunga bank konvensional atau kelalaian tak terduga, dana wajib dipisahkan ke rekening dana sosial/purifikasi (tidak dipakai untuk operasional konsumsi).",
    isChecked: true,
    auditorRemarks: "Buku rekening purifikasi nihil transaksi non-halal triwulan ini.",
    updatedAt: "2026-06-14"
  },
  {
    id: "aud6",
    category: "Cooking Process",
    task: "Keabsahan jaminan halal (SJH) kru dapur & juru sembelih",
    description: "Pelatihan internal berkala cara menjaga kebersihan tangan, thaharah, dan jaminan steril bahan kotoran.",
    isChecked: false,
    auditorRemarks: "Training batch-2 dijadwalkan akhir Juni 2026.",
    updatedAt: "2026-06-18"
  }
];

// 5. Initial Financing contracts
export const initialFinancingContracts: ShariaFinancingContract[] = [
  {
    id: "CON-MUD-04",
    investorName: "Baitul Maal Tazkia Equity",
    principalAmount: 250000000,
    durationMonths: 24,
    rateType: "Mudharabah",
    profitRatioOwner: 65,
    profitRatioInvestor: 35,
    status: "Active",
    createdAt: "2026-01-10"
  },
  {
    id: "CON-MUR-11",
    investorName: "PT Amanah Hijrah Lestari",
    principalAmount: 120000000,
    durationMonths: 12,
    rateType: "Murabahah",
    profitRatioOwner: 0,
    profitRatioInvestor: 0,
    commodityCost: 100000000,
    sellingPrice: 120000000, // cost + 20jt margin
    status: "Active",
    createdAt: "2026-04-15"
  }
];
