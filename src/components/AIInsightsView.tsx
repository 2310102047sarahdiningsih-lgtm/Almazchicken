import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Sparkles, 
  Send, 
  TrendingUp, 
  Users, 
  Lightbulb, 
  ShieldCheck, 
  AlertTriangle, 
  RefreshCw, 
  ArrowRight, 
  MessageSquare,
  TrendingDown,
  Percent,
  CheckCircle2,
  HelpCircle,
  Clock,
  Coins,
  ChevronRight
} from "lucide-react";
import { Transaction, InventoryItem, ShariaAuditTask } from "../types";

interface AIInsightsProps {
  transactions: Transaction[];
  inventory: InventoryItem[];
  auditTasks: ShariaAuditTask[];
}

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

export default function AIInsightsView({ transactions, inventory, auditTasks }: AIInsightsProps) {
  // State for Sales Predictions
  const [predictionTab, setPredictionTab] = useState<"7d" | "30d" | "1y">("7d");
  
  // State for Chatbot
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "Bismillahirrahmannirrahim. Assalamu'alaikum! Saya adalah **Sheikh Al-Almaz AI**, Dewan Pengawas Syariah digital Anda.\n\nSaya siap membantu menganalisis kepatuhan jaminan produk halal, memproyeksikan penjualan, menganalisis retensi pelanggan, atau membedah kaidah fiqh muamalat untuk keberkahan bisnis kuliner Anda. Silakan tanyakan apa saja!",
      timestamp: new Date()
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // State for AI Halal Score (interactive simulation mode)
  const baseHalalScore = useMemo(() => {
    const total = auditTasks.length;
    const passed = auditTasks.filter(t => t.isChecked).length;
    return Math.round((passed / (total || 1)) * 100);
  }, [auditTasks]);
  
  const [simulatedScore, setSimulatedScore] = useState<number>(baseHalalScore);
  const [isSimulatingScore, setIsSimulatingScore] = useState(false);

  // Sync simulated score with base score unless user is dragging the simulator manually
  useEffect(() => {
    if (!isSimulatingScore) {
      setSimulatedScore(baseHalalScore);
    }
  }, [baseHalalScore, isSimulatingScore]);

  // Determine current Halal Category
  const scoreCategory = useMemo(() => {
    const score = simulatedScore;
    if (score >= 90) return { label: "Excellent", color: "text-emerald-600 bg-emerald-50 border-emerald-200", stroke: "#059669", description: "Sistem operasional dan rantai pasok memenuhi 100% rukun kepatuhan halal & thoyyib tanpa keraguan syubhat." };
    if (score >= 70) return { label: "Good", color: "text-amber-600 bg-amber-50 border-amber-200", stroke: "#d97706", description: "Kondisi halal aman dan baik. Namun, beberapa dokumen dari suplier perlu segera dilengkapi." };
    return { label: "Warning", color: "text-rose-600 bg-rose-50 border-rose-200", stroke: "#e11d48", description: "Perhatian tinggi! Ada sertifikat bahan baku krusial yang kedaluwarsa atau potensi ketidaksesuaian prosedur thaharah." };
  }, [simulatedScore]);

  // Auto scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatLoading]);

  // Handle preset quick messages
  const handleQuickQuestion = (question: string) => {
    setChatInput("");
    sendChatMessage(question);
  };

  // Submit message to backend
  const sendChatMessage = async (msgText: string) => {
    const textToSend = msgText || chatInput;
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);

    try {
      // Map history format safely
      const historyPayload = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload
        })
      });

      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: "model",
            content: data.reply,
            timestamp: new Date()
          }
        ]);
      } else {
        throw new Error(data.error || "Gagal memperoleh balasan syariah.");
      }
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          content: `⚠️ **Maaf, koneksi terputus.**\n\nGagal terhubung dengan server kecerdasan AI. Namun, Anda dapat mencoba mengetik kembali atau memeriksa koneksi jaringan Anda kawan.`,
          timestamp: new Date()
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Sales predictions helper charts calculations
  const predictionData = useMemo(() => {
    if (predictionTab === "7d") {
      return {
        title: "Proyeksi 7 Hari Mendatang",
        growth: "12.8%",
        trend: "up",
        total: "Rp 18.450.000",
        desc: "Didorong oleh lonjakan pesanan paket Jumat Berkah dan jadwal sarapan pagi kelompok mahasiswa Tazkia.",
        points: [
          { label: "Sen", value: 1800, isPredicted: false },
          { label: "Sel", value: 2100, isPredicted: false },
          { label: "Rab", value: 1950, isPredicted: false },
          { label: "Kam", value: 2300, isPredicted: false },
          { label: "Jum (Hari ini)", value: 2800, isPredicted: false },
          { label: "Sab (Prediksi)", value: 3100, isPredicted: true },
          { label: "Min (Prediksi)", value: 2900, isPredicted: true },
          { label: "Sen (Prediksi)", value: 3300, isPredicted: true },
        ]
      };
    } else if (predictionTab === "30d") {
      return {
        title: "Proyeksi 30 Hari Mendatang",
        growth: "18.5%",
        trend: "up",
        total: "Rp 84.200.000",
        desc: "Dihitung dari penambahan menu Paket Rahmat kombo baru dan peningkatan pemesanan katering wisuda Tazkia.",
        points: [
          { label: "Minggu 1", value: 12500, isPredicted: false },
          { label: "Minggu 2", value: 14200, isPredicted: false },
          { label: "Minggu 3", value: 13800, isPredicted: false },
          { label: "Minggu 4", value: 15500, isPredicted: false },
          { label: "Proyeksi W5", value: 17800, isPredicted: true },
          { label: "Proyeksi W6", value: 19400, isPredicted: true },
          { label: "Proyeksi W7", value: 2200, isPredicted: true }, // scaled down for visual consistency
          { label: "Proyeksi W8", value: 24500, isPredicted: true },
        ]
      };
    } else {
      return {
        title: "Proyeksi Pertumbuhan 1 Tahun",
        growth: "145.0%",
        trend: "up",
        total: "Rp 1.150.000.000",
        desc: "Asumsi pembukaan 1 cabang waralaba syariah di Bogor dengan akad pembiayaan Murabahah murni tanpa riba.",
        points: [
          { label: "Q1-25", value: 45000, isPredicted: false },
          { label: "Q2-25", value: 52000, isPredicted: false },
          { label: "Q3-25", value: 61000, isPredicted: false },
          { label: "Q4-25", value: 74000, isPredicted: false },
          { label: "Q1-26 (Prediksi)", value: 92000, isPredicted: true },
          { label: "Q2-26 (Prediksi)", value: 110000, isPredicted: true },
          { label: "Q3-26 (Prediksi)", value: 135000, isPredicted: true },
          { label: "Q4-26 (Prediksi)", value: 180000, isPredicted: true },
        ]
      };
    }
  }, [predictionTab]);

  // SVG Area Chart points builder
  const chartSvgPath = useMemo(() => {
    const width = 600;
    const height = 220;
    const padding = 40;
    const points = predictionData.points;
    
    const maxVal = Math.max(...points.map(p => p.value)) * 1.1;
    const minVal = Math.min(...points.map(p => p.value)) * 0.9;
    const valRange = maxVal - minVal || 1;

    const xCoords = points.map((_, i) => padding + (i * (width - padding * 2) / (points.length - 1)));
    const yCoords = points.map(p => height - padding - ((p.value - minVal) / valRange * (height - padding * 2)));

    // Construct SVG d attribute for main line
    let linePath = `M ${xCoords[0]} ${yCoords[0]}`;
    for (let i = 1; i < points.length; i++) {
      linePath += ` L ${xCoords[i]} ${yCoords[i]}`;
    }

    // Path for historical (solid) and predicted (dashed) split
    // Find index where prediction starts
    const predictionStartIndex = points.findIndex(p => p.isPredicted);
    let solidPath = "";
    let dashedPath = "";

    if (predictionStartIndex !== -1) {
      solidPath = `M ${xCoords[0]} ${yCoords[0]}`;
      for (let i = 1; i <= predictionStartIndex; i++) {
        solidPath += ` L ${xCoords[i]} ${yCoords[i]}`;
      }

      dashedPath = `M ${xCoords[predictionStartIndex]} ${yCoords[predictionStartIndex]}`;
      for (let i = predictionStartIndex; i < points.length; i++) {
        dashedPath += ` L ${xCoords[i]} ${yCoords[i]}`;
      }
    } else {
      solidPath = linePath;
    }

    // Gradient area path
    const areaPath = `${linePath} L ${xCoords[xCoords.length - 1]} ${height - padding} L ${xCoords[0]} ${height - padding} Z`;

    return {
      xCoords,
      yCoords,
      linePath,
      solidPath,
      dashedPath,
      areaPath,
      width,
      height,
      padding
    };
  }, [predictionData]);

  // AI Business Recommendations list
  const businessRecommendations = [
    {
      id: "rec1",
      title: "Optimasi Suplier Bahan Marinade Halal",
      impact: "Tinggi",
      category: "Jaminan Halal",
      desc: "Segera lakukan verifikasi berkas halal dari distributor rempah bubuk impor untuk mengamankan 100% kehalalan bahan pasokan bumbu.",
      saving: "Rp 1.500.000 / bln",
      action: "Unggah dokumen jaminan halal murni distributor di panel log audit.",
      icon: ShieldCheck,
      color: "emerald"
    },
    {
      id: "rec2",
      title: "Kampanye Promo 'Jumat Berkah Berbagi'",
      impact: "Tinggi",
      category: "Peluang Omset",
      desc: "Implementasikan paket sedekah otomatis di mana Rp 1.000 dari setiap pembelian menu paket kombo disalurkan sebagai infaq langsung ke asnaf Tazkia.",
      saving: "+15% Konversi Pelanggan",
      action: "Aktifkan program donasi otomatis di menu keuangan.",
      icon: TrendingUp,
      color: "amber"
    },
    {
      id: "rec3",
      title: "Restrukturisasi Kontrak Suplier Madu Almaz",
      impact: "Sedang",
      category: "Kepatuhan Akad",
      desc: "Gunakan Akad Murabahah (jual beli amanah bertempo) dengan suplier madu peternak lokal Jawa Barat ketimbang cicilan tempo bunga tidak jelas.",
      saving: "Bebas Syubhat & Riba",
      action: "Tanda tangani draf kesepakatan akad Murabahah digital baru.",
      icon: Coins,
      color: "amber"
    }
  ];

  // Helper component to render markdown inline bolding
  const renderInlineMarkdown = (text: string) => {
    if (!text) return "";
    
    // Split by lines to preserve spacing
    const lines = text.split("\n");
    return lines.map((line, lIdx) => {
      // Heading 3
      if (line.startsWith("### ")) {
        return (
          <h4 key={lIdx} className="font-display font-bold text-[#0F5132] text-sm mt-3 mb-1.5 flex items-center gap-1.5 border-b border-zinc-100 pb-1">
            {line.substring(4)}
          </h4>
        );
      }
      // Bullets
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        const itemText = line.trim().substring(2);
        return (
          <li key={lIdx} className="ml-4 py-0.5 list-disc text-zinc-700 text-xs leading-relaxed">
            {parseBoldText(itemText)}
          </li>
        );
      }
      // Numbers
      if (line.trim().match(/^\d+\./)) {
        return (
          <p key={lIdx} className="pl-3 border-l-2 border-amber-400 py-1 my-1 text-zinc-700 text-xs bg-zinc-50 rounded-r">
            {parseBoldText(line)}
          </p>
        );
      }
      // Standard line
      if (line.trim() === "") {
        return <div key={lIdx} className="h-1.5" />;
      }
      return (
        <p key={lIdx} className="text-zinc-600 text-xs leading-relaxed my-1">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-zinc-900">{part}</strong> : part);
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-805">
      
      {/* Title & Introduction block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-5">
        <div>
          <h2 className="font-display font-black text-2xl text-almaz-green-dark tracking-tight">Kecerdasan Buatan (AI) Insights</h2>
          <p className="text-xs text-zinc-400 mt-1">Layanan analisis prediktif jaminan halal, proyeksi rezeki omset, dan asisten syariah murni dengan Gemini.</p>
        </div>
        
        {/* Status indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-[10px] font-medium text-zinc-500 font-mono self-start md:self-auto">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Sistem Gemini 3.5 Flash Aktif</span>
        </div>
      </div>

      {/* Feature 5: AI Halal Score (Key Metric Gauge Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-1 premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80 flex flex-col justify-between shadow-sm relative">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-xs text-zinc-400 uppercase tracking-wider">AI Halal Assurance Score</h3>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${scoreCategory.color}`}>
              {scoreCategory.label}
            </span>
          </div>

          {/* Semicircular SVG Gauge Chart */}
          <div className="flex justify-center items-center py-6">
            <div className="relative h-36 w-60">
              <svg className="w-full h-full" viewBox="0 0 200 100">
                <defs>
                  {/* Glowing Halal gradient */}
                  <linearGradient id="halalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ef4444" /> {/* red for warning */}
                    <stop offset="50%" stopColor="#f59e0b" /> {/* amber for good */}
                    <stop offset="100%" stopColor="#10b981" /> {/* emerald for excellent */}
                  </linearGradient>
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <drop-shadow dx="0" dy="2" stdDeviation="3" floodColor="#10b981" floodOpacity="0.3" />
                  </filter>
                </defs>
                
                {/* Background arc track */}
                <path 
                  d="M 20 90 A 80 80 0 0 1 180 90" 
                  fill="none" 
                  stroke="#f1f5f9" 
                  strokeWidth="16" 
                  strokeLinecap="round" 
                />

                {/* Progress arc using stroke-dasharray & stroke-dashoffset */}
                {/* Total length of semicircle of radius 80 = PI * 80 ≈ 251.3 */}
                <path 
                  d="M 20 90 A 80 80 0 0 1 180 90" 
                  fill="none" 
                  stroke="url(#halalGradient)" 
                  strokeWidth="16" 
                  strokeLinecap="round" 
                  strokeDasharray="251.3"
                  strokeDashoffset={251.3 - (251.3 * simulatedScore / 100)}
                  className="transition-all duration-1000 ease-out"
                />

                {/* Needle rotate formula: degree from -90 to 90 degrees based on score */}
                {/* Needle position anchor in middle at (100, 90) */}
                <g transform={`rotate(${-90 + (simulatedScore / 100 * 180)}, 100, 90)`} className="transition-all duration-1000 ease-out">
                  <polygon points="97,90 100,20 103,90" fill="#1e293b" />
                  <circle cx="100" cy="90" r="6" fill="#1e293b" />
                </g>

                {/* Label values limits */}
                <text x="20" y="100" textAnchor="middle" className="fill-zinc-350 text-[10px] font-mono font-bold">0</text>
                <text x="180" y="100" textAnchor="middle" className="fill-zinc-350 text-[10px] font-mono font-bold">100</text>
              </svg>

              {/* Large Score central label overlays */}
              <div className="absolute inset-x-0 bottom-1 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-black font-display text-zinc-900 tracking-tight leading-none">
                  {simulatedScore}%
                </span>
                <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold mt-1 font-mono">
                  Halal & Thoyyib
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-zinc-500 leading-normal text-center font-sans mb-3">
            {scoreCategory.description}
          </p>

          {/* Interactive Halal Score Simulator */}
          <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-200 mt-2">
            <div className="flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wide mb-1.5">
              <span>Simulasi Nilai Skor Halal</span>
              <button 
                onClick={() => {
                  setIsSimulatingScore(false);
                  setSimulatedScore(baseHalalScore);
                }}
                className={`text-almaz-green-dark hover:underline flex items-center gap-0.5 ${!isSimulatingScore ? 'opacity-0 pointer-events-none' : ''}`}
              >
                <RefreshCw className="h-3 w-3" /> Reset Data Real
              </button>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={simulatedScore}
              onChange={(e) => {
                setIsSimulatingScore(true);
                setSimulatedScore(Number(e.target.value));
              }}
              className="w-full accent-[#0F5132] cursor-pointer h-1 bg-zinc-200 rounded"
            />
            <div className="flex justify-between text-[9px] text-zinc-400 mt-1 font-mono">
              <span className="text-rose-500 font-bold">Warning (&lt;70)</span>
              <span className="text-amber-600 font-bold">Good (70-89)</span>
              <span className="text-emerald-600 font-bold">Excellent (90+)</span>
            </div>
          </div>
        </div>

        {/* Feature 1: Prediksi Penjualan (Sales Predictions with custom SVG charts) */}
        <div className="lg:col-span-2 premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
            <div>
              <h3 className="font-display font-bold text-sm text-zinc-800">Proyeksi & Prediksi Penjualan</h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">Analisis tren musiman berbasis data transaksi historis Almaz.</p>
            </div>
            
            {/* Interval switch */}
            <div className="flex bg-zinc-100 p-0.5 rounded-xl border border-zinc-200">
              <button 
                onClick={() => setPredictionTab("7d")}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${predictionTab === "7d" ? "bg-white text-almaz-green-dark shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}
              >
                7 Hari
              </button>
              <button 
                onClick={() => setPredictionTab("30d")}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${predictionTab === "30d" ? "bg-white text-almaz-green-dark shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}
              >
                30 Hari
              </button>
              <button 
                onClick={() => setPredictionTab("1y")}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${predictionTab === "1y" ? "bg-white text-almaz-green-dark shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}
              >
                1 Tahun
              </button>
            </div>
          </div>

          {/* SVG Line / Area prediction diagram */}
          <div className="py-4 relative">
            <svg 
              className="w-full h-44 border border-dashed border-zinc-100 bg-zinc-50/50 rounded-xl"
              viewBox={`0 0 ${chartSvgPath.width} ${chartSvgPath.height}`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.2"/>
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0"/>
                </linearGradient>
              </defs>

              {/* Horizontal grid guide lines */}
              <line x1={chartSvgPath.padding} y1={50} x2={chartSvgPath.width - chartSvgPath.padding} y2={50} stroke="#f1f5f9" strokeWidth="1" />
              <line x1={chartSvgPath.padding} y1={110} x2={chartSvgPath.width - chartSvgPath.padding} y2={110} stroke="#f1f5f9" strokeWidth="1" />
              <line x1={chartSvgPath.padding} y1={170} x2={chartSvgPath.width - chartSvgPath.padding} y2={170} stroke="#f1f5f9" strokeWidth="1" />

              {/* Solid gradient area fill */}
              <path d={chartSvgPath.areaPath} fill="url(#areaGrad)" />

              {/* Solid part of line (historical) */}
              <path d={chartSvgPath.solidPath} fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round" />

              {/* Dashed part of line (predicted) */}
              <path d={chartSvgPath.dashedPath} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 4" />

              {/* Points circles */}
              {predictionData.points.map((p, idx) => (
                <g key={idx}>
                  <circle 
                    cx={chartSvgPath.xCoords[idx]} 
                    cy={chartSvgPath.yCoords[idx]} 
                    r={p.isPredicted ? "4" : "5"} 
                    fill={p.isPredicted ? "#ffffff" : "#047857"} 
                    stroke="#10b981" 
                    strokeWidth="2" 
                  />
                  {/* labels on data points */}
                  <text 
                    x={chartSvgPath.xCoords[idx]} 
                    y={chartSvgPath.height - 12} 
                    textAnchor="middle" 
                    className="fill-zinc-400 font-mono text-[9px] font-bold"
                  >
                    {p.label}
                  </text>
                  
                  {/* Values popup */}
                  <text 
                    x={chartSvgPath.xCoords[idx]} 
                    y={chartSvgPath.yCoords[idx] - 10} 
                    textAnchor="middle" 
                    className="fill-zinc-800 font-mono text-[8px] font-extrabold bg-white"
                  >
                    {p.value >= 1000 ? `${(p.value/1000).toFixed(1)}k` : p.value}
                  </text>
                </g>
              ))}
            </svg>

            {/* Prediction Label watermark */}
            <div className="absolute top-6 right-6 flex items-center gap-2 px-2 py-1 bg-white border border-zinc-200 rounded text-[9px] font-mono shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-zinc-650">Garis Putus-Putus: Proyeksi AI</span>
            </div>
          </div>

          {/* Quick Stats Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-zinc-100 pt-3">
            <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200">
              <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider block">Total Pendapatan Terproyeksi</span>
              <p className="font-display font-black text-sm text-zinc-900 mt-1">{predictionData.total}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <span className="text-[10px] text-emerald-600 font-mono uppercase tracking-wider block">Estimasi Pertumbuhan</span>
              <p className="font-display font-black text-sm text-emerald-700 mt-1 flex items-center gap-1">
                <TrendingUp className="h-4 w-4 shrink-0" />
                <span>{predictionData.growth}</span>
              </p>
            </div>
            <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 col-span-1">
              <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider block">Faktor Pendukung</span>
              <p className="text-[10px] text-zinc-600 mt-1 line-clamp-1 leading-normal font-sans">{predictionData.desc}</p>
            </div>
          </div>
        </div>

      </div>

      {/* Grid: Feature 2 (Customer Analysis) & Feature 3 (AI Business Recommendations) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Feature 2: Analisis Pelanggan (Customer Analysis) */}
        <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-zinc-800">Analisis Pelanggan & Segmentasi</h3>
                <p className="text-[11px] text-zinc-400">Peta demografi pembeli serta karakteristik loyalitas syariah.</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 my-2">
            
            {/* Demographics bar chart custom blocks */}
            <div className="space-y-2.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block">Sektor Pembeli Terbesar</span>
              
              <div className="space-y-2 text-[11px]">
                {/* Segment 1 */}
                <div>
                  <div className="flex justify-between text-zinc-650 mb-1">
                    <span className="font-medium">Mahasiswa Kampus Tazkia Hub</span>
                    <span className="font-bold font-mono">58% (Loyalitas Sangat Tinggi)</span>
                  </div>
                  <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#0F5132] h-full rounded-full transition-all duration-1000" style={{ width: "58%" }}></div>
                  </div>
                </div>

                {/* Segment 2 */}
                <div>
                  <div className="flex justify-between text-zinc-650 mb-1">
                    <span className="font-medium">Keluarga & Warga Lokal Sentul</span>
                    <span className="font-bold font-mono">25% (Rata-rata Pembelian Tinggi)</span>
                  </div>
                  <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full transition-all duration-1000" style={{ width: "25%" }}></div>
                  </div>
                </div>

                {/* Segment 3 */}
                <div>
                  <div className="flex justify-between text-zinc-650 mb-1">
                    <span className="font-medium">Pesanan Delivery Online</span>
                    <span className="font-bold font-mono">17% (Pertumbuhan Pesat)</span>
                  </div>
                  <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full transition-all duration-1000" style={{ width: "17%" }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Core client behaviors cards */}
            <div className="grid grid-cols-2 gap-3.5 pt-2">
              <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs space-y-1">
                <span className="text-[10px] text-zinc-400 font-mono uppercase">Retention Rate</span>
                <p className="font-display font-black text-[#0F5132] text-sm flex items-center gap-0.5">
                  <Percent className="h-3.5 w-3.5" />
                  <span>74.2%</span>
                </p>
                <p className="text-[9px] text-zinc-500 leading-normal">Pembelian ulang dalam kurun waktu 30 hari terakhir.</p>
              </div>

              <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs space-y-1">
                <span className="text-[10px] text-zinc-400 font-mono uppercase">Peak Ordering Hours</span>
                <p className="font-display font-black text-amber-700 text-sm flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>12:00 - 13:30</span>
                </p>
                <p className="text-[9px] text-zinc-500 leading-normal">Lonjakan pesanan makan siang mahasiswa pasca-kuliah.</p>
              </div>
            </div>

            {/* Sentiment quote card */}
            <div className="bg-[#fbfcfa] border border-zinc-205 border-l-4 border-l-[#0F5132] p-3 rounded-r-xl">
              <p className="text-[10px] italic text-zinc-500 leading-normal">
                "Umpan balik pembeli di google maps menunjukkan indeks rasa syukur yang tinggi atas kebersihan sertifikat halal yang dipajang di dekat kasir, didukung dengan keramahan tim pramusaji."
              </p>
              <span className="block text-[9px] text-zinc-400 font-bold mt-2 text-right">— AI Sentiment Tracker</span>
            </div>

          </div>
        </div>

        {/* Feature 3: Rekomendasi Bisnis dari AI (AI Business Recommendations) */}
        <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-zinc-800">Rekomendasi Bisnis Syariah Berkah</h3>
                <p className="text-[11px] text-zinc-400">Rencana aksi konkret divalidasi aturan muamalat untuk keberlanjutan profit.</p>
              </div>
            </div>
          </div>

          <div className="space-y-3.5 my-2">
            {businessRecommendations.map((rec) => {
              const Icon = rec.icon;
              return (
                <div key={rec.id} className="p-3 border border-zinc-200 bg-zinc-50/50 rounded-xl text-xs space-y-2 hover:border-zinc-300 transition-all">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded bg-white text-[#0F5132] border border-zinc-200 shrink-0`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-zinc-850 text-[11px] leading-tight">{rec.title}</h4>
                        <span className="text-[9px] text-[#0F5132] font-mono uppercase bg-emerald-50 px-1 rounded font-bold border border-emerald-100">{rec.category}</span>
                      </div>
                    </div>
                    {/* Impact Tag */}
                    <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase font-mono ${rec.impact === "Tinggi" ? "bg-red-50 text-red-600 border border-red-200" : "bg-zinc-50 text-zinc-500 border border-zinc-200"}`}>
                      Prioritas {rec.impact}
                    </span>
                  </div>

                  <p className="text-[10.5px] text-zinc-500 leading-normal font-sans">
                    {rec.desc}
                  </p>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-dashed border-zinc-200 text-[10px] text-zinc-600">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-zinc-450 uppercase text-[8px] font-mono">Peluang Nilai Tambah:</span>
                      <span className="font-bold text-[#0F5132] font-mono">{rec.saving}</span>
                    </div>
                    
                    <button className="text-[#0F5132] hover:underline font-bold flex items-center gap-0.5 cursor-pointer self-end sm:self-auto uppercase tracking-wide text-[9px]">
                      <span>Kerjakan</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Feature 4: Chatbot AI (AI Assistant Panel) */}
      <div className="premium-glass p-5 rounded-2xl bg-white border border-[#0F5132]/10 shadow-md">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-150 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#0F5132] text-white flex items-center justify-center shadow">
              <MessageSquare className="h-5 w-5 fill-white/10" strokeWidth={2} />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-zinc-800">Konsultasi Syariah Digital (Chatbot AI)</h3>
              <p className="text-[10px] text-zinc-400">Ajukan pertanyaan seputar Fiqh Muamalat, perhitungan Zakat, atau draf akad.</p>
            </div>
          </div>
          
          <button 
            onClick={() => {
              setMessages([
                {
                  role: "model",
                  content: "Bismillahirrahmannirrahim. Assalamu'alaikum! Obrolan telah diatur ulang. Ada pilar fiqh atau strategi keuangan Almaz Chicken yang ingin Anda diskusikan kawan?",
                  timestamp: new Date()
                }
              ]);
            }}
            className="text-[9px] uppercase tracking-wider font-bold font-mono text-zinc-400 hover:text-zinc-650 flex items-center gap-1 px-2.5 py-1.5 hover:bg-zinc-100 rounded-lg border border-zinc-200 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" /> Bersihkan Obrolan
          </button>
        </div>

        {/* Chat screen Area */}
        <div className="h-80 overflow-y-auto p-4 bg-zinc-50 border border-zinc-200/50 rounded-xl my-4 space-y-4 font-sans text-xs">
          {messages.map((m, idx) => (
            <div 
              key={idx} 
              className={`flex items-start gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {/* Avatar indicator */}
              {m.role !== "user" && (
                <div className="h-8 w-8 rounded-lg bg-[#0F5132] text-amber-550 flex items-center justify-center shadow shrink-0 text-amber-400 text-[10px] font-bold font-display border border-amber-500/20">
                  🇸🇲
                </div>
              )}

              <div className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${m.role === "user" ? "bg-[#0F5132] text-white rounded-tr-none" : "bg-white border border-zinc-200 text-zinc-800 rounded-tl-none"}`}>
                <div className="prose max-w-none text-xs break-words space-y-1">
                  {renderInlineMarkdown(m.content)}
                </div>
                
                <span className={`block text-[8px] font-mono mt-2 text-right ${m.role === "user" ? "text-emerald-200" : "text-zinc-400"}`}>
                  {m.timestamp.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>

              {m.role === "user" && (
                <div className="h-8 w-8 rounded-lg bg-zinc-200 text-zinc-700 flex items-center justify-center font-bold shadow shrink-0 text-xs">
                  ME
                </div>
              )}
            </div>
          ))}

          {/* Typing state */}
          {chatLoading && (
            <div className="flex items-start gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-[#0F5132] text-amber-550 flex items-center justify-center shadow shrink-0 text-amber-400 text-xs font-bold font-display">
                🇸🇲
              </div>
              <div className="bg-white border border-zinc-200 rounded-2xl rounded-tl-none p-3 shadow-sm flex items-center gap-2">
                <span className="text-[10px] text-zinc-450 italic">Sheikh Al-Almaz sedang merumuskan nasehat...</span>
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Prompt starter suggestion chips */}
        <div className="my-3 space-y-1.5">
          <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Pertanyaan Siap Pakai:</span>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => handleQuickQuestion("Bagaimana hukum bagi hasil Mudharabah?")}
              className="text-[10px] px-3 py-1.5 bg-zinc-100 hover:bg-[#0F5132]/5 border border-zinc-200 hover:border-[#0F5132]/30 rounded-lg text-zinc-650 hover:text-[#0F5132] cursor-pointer font-medium transition-all"
            >
              Hukum Mudharabah 🤝
            </button>
            <button 
              onClick={() => handleQuickQuestion("Berapa taksiran zakat dari laba kotor Almaz Chicken?")}
              className="text-[10px] px-3 py-1.5 bg-zinc-100 hover:bg-[#0F5132]/5 border border-zinc-200 hover:border-[#0F5132]/30 rounded-lg text-zinc-650 hover:text-[#0F5132] cursor-pointer font-medium transition-all"
            >
              Kalkulasi Zakat Perusahaan 🪙
            </button>
            <button 
              onClick={() => handleQuickQuestion("Berikan prediksi sales Almaz Chicken dalam setahun.")}
              className="text-[10px] px-3 py-1.5 bg-zinc-100 hover:bg-[#0F5132]/5 border border-zinc-200 hover:border-[#0F5132]/30 rounded-lg text-zinc-650 hover:text-[#0F5132] cursor-pointer font-medium transition-all"
            >
              Analisis Proyeksi Omset 📈
            </button>
            <button 
              onClick={() => handleQuickQuestion("Bagaimana menaikkan AI Halal Score dapur?")}
              className="text-[10px] px-3 py-1.5 bg-zinc-100 hover:bg-[#0F5132]/5 border border-zinc-200 hover:border-[#0F5132]/30 rounded-lg text-zinc-650 hover:text-[#0F5132] cursor-pointer font-medium transition-all"
            >
              Naikkan Halal Score 🛡️
            </button>
          </div>
        </div>

        {/* Chat input form */}
        <div className="flex gap-2.5 items-center">
          <input 
            type="text" 
            placeholder="Ketik pertanyaan fiqh muamalat atau analisis bisnis Anda..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && chatInput.trim()) {
                sendChatMessage("");
              }
            }}
            className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-250 rounded-xl text-xs font-sans outline-none focus:ring-1 focus:ring-[#0F5132]"
          />
          <button 
            onClick={() => sendChatMessage("")}
            disabled={chatLoading || !chatInput.trim()}
            className="p-3 bg-[#0F5132] hover:bg-[#082d1c] disabled:bg-zinc-200 disabled:cursor-not-allowed text-white rounded-xl shadow-md transition-all hover:scale-105 cursor-pointer shrink-0"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

    </div>
  );
}
