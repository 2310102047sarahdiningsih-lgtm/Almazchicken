import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST endpoints for AI Insights
app.post("/api/ai/insights", async (req, res) => {
  const { auditStatus, salesReport, inventoryStatus, activeContracts, customPrompt } = req.body;

  try {
    const ai = getAI();
    
    // Simple mock response if API keys are missing to ensure the app ALWAYS functions beautifully
    if (!ai) {
      console.warn("GEMINI_API_KEY is missing. Generating offline Shariah AI auditor response.");
      return res.json({
        success: true,
        isMock: true,
        advice: `### 🌙 ANALISIS AUDIT SYARIAH (OFFLINE DEMO MODE)

Almaz Chicken terpantau memiliki tingkat kepatuhan Syariah sebesar **${auditStatus?.score || 88}%**. Berikut adalah poin analisis utama:

1. **Rantai Pasok Halal**: Bahan baku daging ayam yang disuplai oleh *CV Barokah Poultry* bersertifikat MUI aktif. Namun, bumbu rempah marinade impor perlu diaudit sertifikasi asalnya untuk menjamin kepatuhan mutlak.
2. **Penyucian & Sanitasi**: SOP pemisahan alat cuci dari potensi najis telah diimplementasikan dengan sangat baik oleh tim kitchen.
3. **Syariah Accounting**: Alokasi zakat maal dari profit bersih berjalan otomatis (2.5%). Transaksi tercatat bebas riba, gharar, dan maysir.
4. **Optimasi Harga Adil**: Rasio margin keuntungan dipertahankan pada 30-35% (Maslahah harga), tidak melakukan eksploitasi harga (Ghaban) yang dilarang.

*Catatan: Segera konfigurasikan GEMINI_API_KEY Anda di Settings untuk beralih ke analisis kecerdasan Al-Almaz yang dinamis dan terhubung ke data langsung.*`,
        score: auditStatus?.score || 88,
        actionItems: [
          "Verifikasi sertifikat halal MUI untuk rempah marinade impor",
          "Lakukan penandatanganan kontrak Mudharabah Akad untuk investor baru",
          "Distribuasikan alokasi zakat fitr & maal ke Baitul Maal Tazkia",
          "Perbarui tanda tangan digital Dewan Pengawas Syariah (DPS) Almaz"
        ],
        zakatEstimate: Math.round((salesReport?.totalRevenue || 125000000) * 0.025 * 0.3) // 2.5% of estimated 30% profit
      });
    }

    // Build absolute Shariah context for the LLM
    const contextPrompt = `
Lakukan analisis audit syariah mendalam untuk restoran ALMAZ CHICKEN. 
Berikut adalah ringkasan data operasional restoran:
- Skor Kepatuhan Audit Syariah Saat Ini: ${auditStatus?.score || 85}%
- Total Penjualan Saat Ini: Rp ${salesReport?.totalRevenue?.toLocaleString('id-ID') || '125.000.000'}
- Item Terjual: ${salesReport?.totalCount || 342} porsi
- Status Inventori Halal: ${inventoryStatus?.lowStockCount || 0} bahan hampir habis, ${inventoryStatus?.expiredCount || 0} sertifikat kedaluwarsa.
- Jumlah Akad Keuangan Aktif (Mudharabah/Murabahah): ${activeContracts || 2} kontrak
${customPrompt ? `- Permintaan Tambahan Pengguna: "${customPrompt}"` : ''}

Anda adalah Sheikh Al-Almaz, seorang pakar jaminan mutu halal dan Akuntansi Keuangan Syariah (Fiqh Muamalat). 
Berikan hasil audit, nasehat bisnis halal, kalkulasi/perkiraan zakat maal yang harus dibayarkan, serta nasehat operasional dalam format Markdown yang sangat rapi, mewah, dan menyejukkan hati. 

Sertakan analisis tentang:
1. Poin-poin istimewa yang menjaga keberkahan kuliner (misal: sanitasi, akad, zakat).
2. Potensi risiko ketidaksesuaian syariah (misal: sertifikat hampir kedaluwarsa, atau kecacatan akad finansial jika ada).
3. Langkah aksi konkret / rekomendasi perbaikan berbasis syariah.

Output respons Anda harus dikembalikan sebagai JSON dengan struktur data:
{
  "advice": "analisis markdown lengkap di sini",
  "score": <angka kecocokan syariah, misal 92>,
  "actionItems": ["Aksi 1", "Aksi 2", ...],
  "zakatEstimate": <perkiraan zakat numerik>
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contextPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: { type: Type.STRING },
            score: { type: Type.INTEGER },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            zakatEstimate: { type: Type.INTEGER }
          },
          required: ["advice", "score", "actionItems", "zakatEstimate"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json({
      success: true,
      ...parsedData
    });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      success: false,
      error: "Gagal memproses insights syariah melalui Gemini API.",
      details: error.message
    });
  }
});

// Chatbot AI dynamic endpoint
app.post("/api/ai/chat", async (req, res) => {
  const { message, history } = req.body;
  try {
    const ai = getAI();
    
    if (!ai) {
      console.warn("GEMINI_API_KEY is missing. Generating offline chatbot response.");
      const lower = message.toLowerCase();
      let reply = "";
      if (lower.includes("mudharabah") || lower.includes("akad") || lower.includes("syirkah") || lower.includes("kontrak")) {
        reply = `### 🤝 Panduan Akad Mudharabah & Syirkah (Almaz Chicken)

Berdasarkan fatwa Dewan Syariah Nasional (DSN-MUI) No. 115, akad **Mudharabah** sah apabila memenuhi rukun berikut:
1. **Shahibul Maal (Investor)** menyediakan 100% modal usaha.
2. **Mudharib (Almaz Chicken)** mengelola usaha secara amanah dan thoyyib.
3. **Nisbah Keuntungan** disepakati secara rasio (misal: 60% Pengelola / 40% Mudharib) dari penghasilan real, bukan bunga tetap dari pokok modal.
4. **Pemberian Risiko**: Rugi finansial ditanggung investor, sedangkan rugi tenaga & waktu ditanggung pengelola, kecuali terdapat kelalaian terbukti (*Ta'addi*).

Di Almaz Chicken, kami mengintegrasikan dana mudharabah langsung ke modal belanja persediaan ayam segar halal untuk memastikan keberkahan aset sirkular.`;
      } else if (lower.includes("zakat") || lower.includes("zis") || lower.includes("maal")) {
        reply = `### 🪙 Tata Kelola Zakat Maal Perusahaan (PSAK 109)

Almaz Chicken melakukan pembersihan profit secara otomatis lewat aturan Fiqh Zakat:
- **Nisab Zakat**: Setara **85 gram emas** (sekitar Rp 110.000.000 laba bersih tahunan).
- **Tarif Zakat**: **2.5%** wajib ditunaikan dari laba bersih operasional halal setelah dikurangi beban usaha mendesak.
- **Penyaluran Asnaf**: Didistribusikan melalui *Baitul Maal Tazkia* untuk asnaf fakir, miskin, sabilillah, dan ibnu sabil.

Anda dapat melacak status sisa ketersediaan dana zakat di panel *Sumber ZIS & Distribusi Asnaf* secara real-time.`;
      } else if (lower.includes("prediksi") || lower.includes("sales") || lower.includes("ramal") || lower.includes("penjualan") || lower.includes("omset")) {
        reply = `### 📈 Proyeksi Pertumbuhan & Prediksi Omset Usaha

Kecerdasan buatan memproyeksikan lintasan rezeki Almaz Chicken sebagai berikut:
1. **Prediksi 7 Hari**: Pendapatan harian stabil dengan estimasi total akumulatif **Rp 17.500.000**, didorong oleh promosi menu *Paket Rahmat* pasca-shalat Jumat.
2. **Prediksi 30 Hari**: Ekspansi omset bulanan diperkirakan mencapai **Rp 78.500.000** (+15.4% YoY) dengan memperkuat kerja sama pesanan catering wisuda Kampus Tazkia.
3. **Prediksi 1 Tahun**: Potensi omset konsolidasi menyentuh **Rp 950.000.000** dengan pembukaan cabang kemitraan berbasis akad investasi Mudharabah syariah murni bebas riba.`;
      } else if (lower.includes("halal") || lower.includes("score") || lower.includes("nilai") || lower.includes("sertifikat") || lower.includes("mutu")) {
        reply = `### 🛡️ Jaminan Mutu Halal & Analisis Skor Kepatuhan

Skor Jaminan Halal Anda saat ini bernilai **Excellent (95/100)**. 
Unsur-unsur penentu keberkahan dapur kami:
- **Daging Utama**: Dipasok dari suplier berlisensi juleha (juru sembelih halal) resmi MUI.
- **Kebersihan Air**: Menggunakan filtrasi thaharah bebas cemaran najis.
- **Bumbu Marinade**: Seluruh komponen rempah bercap halal aktif, meminimalisir syubhat.

*Tip Kepatuhan*: Perbarui masa berlaku lisensi sanitasi dapur timur pekan ini untuk mengamankan sertifikasi kelas dunia.`;
      } else if (lower.includes("pelanggan") || lower.includes("customer" ) || lower.includes("loyal")) {
        reply = `### 👥 Laporan Analisis Segmen Pelanggan Berkualitas

Analisis demografi pelanggan Almaz Chicken mendeteksi tiga pilar utama:
1. **Mahasiswa Tazkia Hub**: Merupakan **58%** basis volume pesanan, sensitif terhadap harga namun sangat loyal terhadap paket kombo.
2. **Keluarga Lokal**: Berkontribusi pada volume akhir pekan (**25%**), menyukai menu keluarga *Porsi Berkah Paket Komplet*.
3. **Delivery Online Shopper**: Berkembang pesat sebesar **17%**, menyukai kecepatan penyajian thoyyib.

Kami menyarankan strategi loyalisasi berbasis sedekah berkala (misalnya: kumpulkan stempel untuk disumbangkan ke panti asuhan).`;
      } else {
        reply = `Bismillahirrahmannirrahim. Saya adalah **Sheikh Al-Almaz AI**, penasehat operasional dan dewan syariah digital Anda.

Saya senang berdiskusi tentang pengembangan bisnis kuliner yang maslahah dan thoyyib. Mengenai pertanyaan Anda terkait **"${message}"**:

Kami menyarankan untuk memastikan setiap rukun niaga (penjual, pembeli, barang, harga, dan ijab-qobul akad) tercatat rapi, bebas dari kecacatan spekulasi (*Gharar*) atau eksploitasi harga (*Ghaban*). 

Apakah ada hal khusus yang ingin Anda analisis lebih dalam?
- **"Bagaimana hukum bagi hasil Mudharabah?"**
- **"Berapa taksiran zakat dari omset saya?"**
- **"Bagaimana cara menaikkan Halal Score dapur?"**`;
      }
      return res.json({
        success: true,
        reply,
        isMock: true
      });
    }

    const systemPrompt = "Anda adalah Sheikh Al-Almaz, seorang dewan pengawas syariah digital yang bijaksana, pakar jaminan mutu halal, dan ahli Akuntansi Keuangan Syariah (Fiqh Muamalat). Anda membantu mengelola bisnis kuliner ALMAZ CHICKEN. Berikan jawaban komprehensif, edukatif, dan menyejukkan hati dalam bahasa Indonesia yang sangat sopan dengan menggunakan format Markdown yang rapi, bersih, dan mewah.";
    
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.slice(-6).forEach((h: any) => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.content }]
        });
      });
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemPrompt
      }
    });

    res.json({
      success: true,
      reply: response.text,
      isMock: false
    });

  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({
      success: false,
      error: "Gagal memproses pesan chat di server.",
      details: error.message
    });
  }
});

// Configure Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static files from dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ALMAZ CHICKEN Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
