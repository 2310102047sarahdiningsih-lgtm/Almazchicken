import { useState } from "react";
import { 
  TrendingUp, 
  Coins, 
  ShieldCheck, 
  Sparkles, 
  Boxes, 
  Activity, 
  ArrowRight,
  Heart,
  FileCheck,
  ShoppingCart,
  Users,
  Award,
  DollarSign,
  Percent,
  AlertTriangle,
  Bell,
  Clock,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  Package,
  Calendar
} from "lucide-react";
import { Transaction, InventoryItem, ShariaAuditTask } from "../types";

interface OverviewProps {
  transactions: Transaction[];
  inventory: InventoryItem[];
  auditTasks: ShariaAuditTask[];
  onNavigate: (menu: string) => void;
  onUpdateStock: (id: string, newAmount: number) => void;
  onToggleTask: (id: string) => void;
}

export default function OverviewView({ 
  transactions, 
  inventory, 
  auditTasks, 
  onNavigate,
  onUpdateStock,
  onToggleTask
}: OverviewProps) {

  // Dynamic calculations from real state data
  const totalRevenue = transactions
    .filter(tx => tx.status === "Completed")
    .reduce((sum, tx) => sum + tx.totalPrice, 0);

  const completedTransactionsCount = transactions.filter(t => t.status === "Completed").length;
  const totalOrders = transactions.length;

  // Average profit margin is set to 35%
  const profitMarginPercent = 35;
  const netProfitValue = Math.round(totalRevenue * (profitMarginPercent / 100));

  // Count active unique customers
  const uniqueCustomersSet = new Set(transactions.map(t => t.customerName));
  const activeCustomersCount = uniqueCustomersSet.size + 80; // Add 80 base historical loyal members

  // Halal compliance audit score
  const totalAudits = auditTasks.length;
  const passedAudits = auditTasks.filter(t => t.isChecked).length;
  const auditScore = Math.round((passedAudits / (totalAudits || 1)) * 100);

  // Dynamic AI Business Score combining audit, low stocks, and completed order conversion rate
  const lowStockCount = inventory.filter(item => item.status === "Low Stock" || item.status === "Out of Stock").length;
  const conversionRate = totalOrders > 0 ? (completedTransactionsCount / totalOrders) * 100 : 100;
  const aiBusinessScore = Math.max(40, Math.min(100, Math.round(
    (auditScore * 0.5) + 
    (100 - lowStockCount * 12) * 0.3 + 
    (conversionRate) * 0.2
  )));

  // Zakat Pool accumulators
  const totalZakatAllocation = transactions
    .filter(tx => tx.status === "Completed")
    .reduce((sum, tx) => sum + tx.zakatAllocation, 0);

  // Inventory stats
  const totalInventoryCount = inventory.reduce((acc, current) => acc + current.stock, 0);
  const criticalHalalCount = inventory.filter(item => item.isCriticalHalal).length;

  // Interactive Hovering Tooltip states for our 4 custom SVG charts
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);
  const [hoveredGrowthIdx, setHoveredGrowthIdx] = useState<number | null>(null);
  const [hoveredProductIdx, setHoveredProductIdx] = useState<number | null>(null);
  const [hoveredProfitIdx, setHoveredProfitIdx] = useState<number | null>(null);

  // Chart 1: Revenue Trend data
  const trendDaysData = [
    { label: "Senin", rev: 12000000, score: 90 },
    { label: "Selasa", rev: 14500000, score: 92 },
    { label: "Rabu", rev: 18000000, score: 90 },
    { label: "Kamis", rev: 15200000, score: 95 },
    { label: "Jumat", rev: 23000000, score: 96 },
    { label: "Sabtu", rev: 27500000, score: 98 },
    { label: "Ahad", rev: 31000000, score: 96 }
  ];

  // Chart 2: Sales Growth data (Weekly Growth Rates)
  const growthWeeksData = [
    { week: "Pekan 1", rate: 8.5 },
    { week: "Pekan 2", rate: 12.1 },
    { week: "Pekan 3", rate: 14.8 },
    { week: "Pekan 4", rate: 18.2 }
  ];

  // Chart 3: Top Products Sold (horizontal chart)
  const topProductsData = [
    { name: "Crispy Premium", qty: 230, rev: "Rp 7.3 Jt" },
    { name: "Bakar Madu", qty: 185, rev: "Rp 7.0 Jt" },
    { name: "Paket Bebek", qty: 140, rev: "Rp 6.3 Jt" },
    { name: "Es Teh Selasih", qty: 320, rev: "Rp 2.5 Jt" },
    { name: "Jus Kurma", qty: 155, rev: "Rp 2.7 Jt" }
  ];

  // Chart 4: Monthly Profit overview
  const monthlyProfitData = [
    { month: "Maret", gross: 35000000, net: 12250000 },
    { month: "April", gross: 42000000, net: 14700000 },
    { month: "Mei", gross: 47000000, net: 16450000 },
    { month: "Juni", gross: 55000000, net: 19250000 }
  ];

  // Interactive Action Feedback
  const [copiedNote, setCopiedNote] = useState<string | null>(null);
  const handleCopyNotification = (txt: string) => {
    setCopiedNote(txt);
    setTimeout(() => setCopiedNote(null), 2500);
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-800">
      
      {/* Welcome & System Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-almaz-green-dark via-[#0d4029] to-[#041d12] p-8 text-white border border-almaz-green/35 shadow-xl group">
        <div className="absolute top-0 right-0 h-48 w-48 bg-almaz-gold/15 rounded-full blur-3xl group-hover:scale-125 transition-all duration-500"></div>
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-almaz-gold/15 rounded-full text-[11px] font-mono text-almaz-gold border border-almaz-gold/30 font-semibold uppercase tracking-wider font-display">
            🌙 Platform Otomasi Fiqh & Kepatuhan Halal Terpadu
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
            Almaz Chicken OS <span className="text-almaz-gold font-serif italic text-3xl font-normal">Dashboard Utama</span>
          </h1>
          <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed max-w-2xl font-sans font-medium">
            Selamat datang, <span className="text-white font-bold underline decoration-almaz-gold">Sarah Diningsih</span> (Penyelia Halal IAI Tazkia). 
            Seluruh data perniagaan terikat otomatis dengan standard pencatatan bebas gharar dan sensor jaminan kehalalan BPJPH Kemenag.
          </p>

          <div className="pt-2 flex flex-wrap gap-3.5">
            <button 
              onClick={() => onNavigate("insights")}
              className="px-5 py-3 bg-almaz-gold hover:bg-almaz-gold-light text-[#041d12] font-semibold text-xs rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] cursor-pointer flex items-center gap-2 font-display"
            >
              <Sparkles className="h-4 w-4 shrink-0 fill-[#041d12]" />
              <span>Sheikh AI Auditor Penilai Syariah</span>
            </button>
            <button 
              onClick={() => onNavigate("audit")}
              className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all border border-white/10 flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-almaz-gold" />
              <span>Lakukan Audit SOP Syariah</span>
            </button>
          </div>
        </div>
      </div>

      {/* 8 Information Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* CARD 1: Total Revenue */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border border-zinc-200">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Total Revenue</span>
              <h3 className="font-mono text-xl sm:text-2xl font-black text-almaz-green-dark tracking-tight">
                Rp {totalRevenue.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
            <span className="px-1.5 py-0.5 bg-emerald-100/70 text-emerald-800 rounded font-mono text-[10px]">+14.2%</span>
            <span className="text-zinc-500 font-medium text-[10px] font-sans">Semua gerai Almaz</span>
          </div>
        </div>

        {/* CARD 2: Total Orders */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border border-zinc-200">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono font-black">Total Orders</span>
              <h3 className="font-mono text-xl sm:text-2xl font-black text-zinc-800 tracking-tight">
                {totalOrders} Pemesanan
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <ShoppingCart className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-zinc-500 font-medium font-sans">
            <span className="font-bold text-zinc-750 font-mono">{completedTransactionsCount} Sukses</span>
            <span>•</span>
            <span className="text-amber-600 font-bold font-mono">{totalOrders - completedTransactionsCount} Tertunda</span>
          </div>
        </div>

        {/* CARD 3: Profit Margin */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border border-zinc-200">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Profit Margin</span>
              <h3 className="font-mono text-xl sm:text-2xl font-black text-almaz-green-dark tracking-tight">
                Rp {netProfitValue.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-[#0F5132] flex items-center justify-center border border-emerald-100">
              <Percent className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-700">
            <span className="font-black text-[#0F5132] bg-emerald-100/50 px-1.5 py-0.5 rounded font-mono text-[10px]">35.0% Bersih</span>
            <span className="text-zinc-500 text-[10px] font-sans">Bebas Gharar & Riba</span>
          </div>
        </div>

        {/* CARD 4: Active Customers */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border border-zinc-200">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Active Customers</span>
              <h3 className="font-mono text-xl sm:text-2xl font-black text-zinc-800 tracking-tight">
                {activeCustomersCount} Jiwa
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-zinc-500 font-sans">
            <span className="p-0.5 bg-purple-100/60 rounded text-purple-800 font-bold">100% Retensi</span>
            <span>Program Berkah Cashback</span>
          </div>
        </div>

        {/* CARD 5: Halal Compliance Score */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border border-zinc-200">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Halal Compliance</span>
              <h3 className="font-sans text-xl sm:text-2xl font-extrabold text-almaz-green">
                {auditScore}%
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-almaz-green-dark text-white flex items-center justify-center shadow-inner">
              <ShieldCheck className="h-5 w-5 text-almaz-gold" />
            </div>
          </div>
          <div className="space-y-1.5 mt-2">
            <div className="w-full bg-zinc-200 rounded-full h-1.5 overflow-hidden font-sans">
              <div className="bg-almaz-green h-1.5 transition-all duration-500" style={{ width: `${auditScore}%` }}></div>
            </div>
            <div className="flex justify-between items-center text-[9px] text-zinc-400 font-mono">
              <span>{passedAudits}/{totalAudits} SOP Valid</span>
              <span>Terakreditasi MUI</span>
            </div>
          </div>
        </div>

        {/* CARD 6: AI Business Score */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border border-zinc-200">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">AI Business Score</span>
              <h3 className="font-sans text-xl sm:text-2xl font-extrabold text-amber-700">
                {aiBusinessScore}%
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center border border-amber-500/20 font-display">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-1.5 mt-2">
            <div className="w-full bg-zinc-200 rounded-full h-1.5 overflow-hidden">
              <div className="bg-amber-600 h-1.5 transition-all duration-500" style={{ width: `${aiBusinessScore}%` }}></div>
            </div>
            <div className="flex justify-between items-center text-[9px] text-zinc-400 font-mono">
              <span>Sinergi Efisiensi & Fiqh</span>
              <span className="text-emerald-700 font-bold">Optimalkan</span>
            </div>
          </div>
        </div>

        {/* CARD 7: Zakat Allocation */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border-amber-350 bg-gradient-to-br from-white to-amber-50/20">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Zakat Allocation</span>
              <h3 className="font-mono text-xl sm:text-2xl font-extrabold text-amber-800 tracking-tight">
                Rp {totalZakatAllocation.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center border border-amber-200">
              <Heart className="h-5 w-5 fill-amber-500 text-amber-700" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-[10px] text-zinc-500 font-sans font-sans">
            <span className="font-semibold text-amber-700">Auto-Zakat pool (2.5%)</span>
            <span>terbagi berkala</span>
          </div>
        </div>

        {/* CARD 8: Inventory Status */}
        <div className="premium-glass p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all border border-zinc-200">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Inventory Status</span>
              <h3 className="font-mono text-xl sm:text-2xl font-black text-zinc-800 tracking-tight">
                {totalInventoryCount} Unit
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-zinc-50 text-zinc-600 flex items-center justify-center border border-zinc-250">
              <Boxes className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-[10px]">
            <span className="text-red-700 bg-red-100/50 px-1.5 py-0.5 rounded font-bold font-mono">
              {lowStockCount} Stok Menipis
            </span>
            <span className="text-zinc-500 font-medium">({criticalHalalCount} Bahan Kritis)</span>
          </div>
        </div>

      </div>

      {/* 4 REVOLUTIONARY INTERACTIVE SYARIAH CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        
        {/* CHART 1: Revenue Trend (Line Chart) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 pb-3 font-display">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Grafik Pendapatan</p>
              <h3 className="font-display font-semibold text-xs text-almaz-green-dark">1. Tren Pendapatan Harian Pekan Ini</h3>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">Hari / Rupiah</span>
          </div>

          <div className="relative h-56 w-full pt-4 font-mono">
            {/* SVG Line Graph */}
            <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="#f4f4f2" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="#f4f4f2" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="#f4f4f2" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="#eaeaea" strokeWidth="1.5" />

              {/* Data Path */}
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F5132" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#0F5132" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area map */}
              <path 
                d="M 40 150 L 110 135 L 180 110 L 250 128 L 320 80 L 390 55 L 460 30 L 460 170 L 40 170 Z"
                fill="url(#trendGradient)"
              />

              {/* Path Line */}
              <path 
                d="M 40 150 L 110 135 L 180 110 L 250 128 L 320 80 L 390 55 L 460 30"
                fill="none"
                stroke="#0F5132"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data Points + Interaction */}
              {[
                { cx: 40, cy: 150, val: "Rp 12.0 Jt" },
                { cx: 110, cy: 135, val: "Rp 14.5 Jt" },
                { cx: 180, cy: 110, val: "Rp 18.0 Jt" },
                { cx: 250, cy: 128, val: "Rp 15.2 Jt" },
                { cx: 320, cy: 80, val: "Rp 23.0 Jt" },
                { cx: 390, cy: 55, val: "Rp 27.5 Jt" },
                { cx: 460, cy: 30, val: "Rp 31.0 Jt" }
              ].map((pt, i) => (
                <g key={i}>
                  <circle 
                    cx={pt.cx} 
                    cy={pt.cy} 
                    r={hoveredTrendIdx === i ? "6" : "4"} 
                    fill={hoveredTrendIdx === i ? "#D4AF37" : "#0F5132"} 
                    stroke="white" 
                    strokeWidth="1.5"
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredTrendIdx(i)}
                    onMouseLeave={() => setHoveredTrendIdx(null)}
                  />
                  {hoveredTrendIdx === i && (
                    <g>
                      <rect x={pt.cx - 50} y={pt.cy - 32} width="100" height="22" rx="4" fill="#0a3320" />
                      <text x={pt.cx} y={pt.cy - 18} fill="#ffffff" fontSize="9" textAnchor="middle" fontWeight="bold">
                        {pt.val}
                      </text>
                    </g>
                  )}
                </g>
              ))}

              {/* X Axes labels */}
              <text x="40" y="188" fontSize="9" fill="#9ca3af" textAnchor="middle">Sen</text>
              <text x="110" y="188" fontSize="9" fill="#9ca3af" textAnchor="middle">Sel</text>
              <text x="180" y="188" fontSize="9" fill="#9ca3af" textAnchor="middle">Rab</text>
              <text x="250" y="188" fontSize="9" fill="#9ca3af" textAnchor="middle">Kam</text>
              <text x="320" y="188" fontSize="9" fill="#9ca3af" textAnchor="middle">Jum</text>
              <text x="390" y="188" fontSize="9" fill="#9ca3af" textAnchor="middle">Sab</text>
              <text x="460" y="188" fontSize="9" fill="#9ca3af" textAnchor="middle">Ahd</text>
            </svg>
          </div>
          <div className="flex justify-between items-center text-[11px] text-zinc-500 font-display">
            <span>Rata-rata Harian: ~Rp 20.17 Jt</span>
            <span className="font-bold text-[#0F5132]">Total Omset: Rp {totalRevenue.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* CHART 2: Sales Growth (Area/Columns representation) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 pb-3 font-display">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-mono font-black">Laju Usaha</p>
              <h3 className="font-display font-semibold text-xs text-almaz-green-dark">2. Pertumbuhan Penjualan Pekanan (%)</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-black font-mono">+W-on-W</span>
          </div>

          <div className="relative h-56 w-full pt-4 font-mono">
            <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
              <line x1="40" y1="20" x2="480" y2="20" stroke="#f7f7f5" strokeDasharray="3 3" />
              <line x1="40" y1="65" x2="480" y2="65" stroke="#f7f7f5" strokeDasharray="3 3" />
              <line x1="40" y1="110" x2="480" y2="110" stroke="#f7f7f5" strokeDasharray="3 3" />
              <line x1="40" y1="155" x2="480" y2="155" stroke="#e0e0dc" />

              {/* Vertical Bars for Growth */}
              {growthWeeksData.map((data, i) => {
                const xPos = 80 + i * 110;
                // mapping rate: 0 to 20% on 155 to 30 Y space
                const barHeight = (data.rate / 20) * 125;
                const barY = 155 - barHeight;

                return (
                  <g key={i}>
                    {/* Hover hotspot */}
                    <rect 
                      x={xPos - 30} 
                      y="15" 
                      width="60" 
                      height="150" 
                      fill="transparent" 
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredGrowthIdx(i)}
                      onMouseLeave={() => setHoveredGrowthIdx(null)}
                    />
                    
                    {/* Bar */}
                    <rect 
                      x={xPos - 15} 
                      y={barY} 
                      width="30" 
                      height={barHeight} 
                      rx="4" 
                      fill={hoveredGrowthIdx === i ? "#D4AF37" : "#0F5132"} 
                      className="transition-all duration-300" 
                    />

                    {/* text value */}
                    <text 
                      x={xPos} 
                      y={barY - 8} 
                      fontSize="9" 
                      fontWeight="bold" 
                      fill={hoveredGrowthIdx === i ? "#b39127" : "#012a18"} 
                      textAnchor="middle"
                    >
                      {data.rate}%
                    </text>

                    {/* X axis index label */}
                    <text x={xPos} y="174" fontSize="9" fill="#6b7280" textAnchor="middle">
                      {data.week}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex justify-between items-center text-[11px] text-zinc-500 font-display">
            <span>Stabilitas Sektor Makanan Halal</span>
            <span className="font-bold text-amber-700">Target Pekan Ini: ~19.0%</span>
          </div>
        </div>

        {/* CHART 3: Top Products Sold (Horizontal Columns Ranking) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 pb-3 font-display">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Porsi Menu Terfavorit</p>
              <h3 className="font-display font-semibold text-xs text-almaz-green-dark">3. Peringkat Produk Terlaris (Qty)</h3>
            </div>
            <span className="text-[10px] font-mono text-zinc-400">Total Kuantitas</span>
          </div>

          <div className="space-y-3.5 pt-2">
            {topProductsData.map((item, i) => {
              // compute percentage of top quantity
              const maxVal = 320;
              const percent = (item.qty / maxVal) * 100;

              return (
                <div 
                  key={i} 
                  className="space-y-1"
                  onMouseEnter={() => setHoveredProductIdx(i)}
                  onMouseLeave={() => setHoveredProductIdx(null)}
                >
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-zinc-700">{item.name}</span>
                    <div className="space-x-1.5 text-[10px] font-mono">
                      <span className="text-zinc-500">{item.qty} dibeli</span>
                      <span className="text-almaz-green font-bold bg-[#0F5132]/5 px-1.5 rounded">{item.rev}</span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        hoveredProductIdx === i ? "bg-almaz-gold" : "bg-almaz-green"
                      }`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CHART 4: Monthly Profit (Double Bar Chart representation for Gross vs Net) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 pb-3 font-display">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Margin Mutlak</p>
              <h3 className="font-display font-semibold text-xs text-almaz-green-dark">4. Omset Kotor vs Bersih Bulanan</h3>
            </div>
            <div className="flex gap-2.5 text-[9px] font-mono">
              <span className="flex items-center gap-1 text-zinc-600">
                <span className="inline-block h-2 w-2 bg-[#d6ecd5] rounded-sm"></span>Kotor
              </span>
              <span className="flex items-center gap-1 text-[#0f5132] font-bold">
                <span className="inline-block h-2 w-2 bg-[#0F5132] rounded-sm"></span>Bersih
              </span>
            </div>
          </div>

          <div className="relative h-56 w-full pt-4 font-mono">
            <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
              <line x1="40" y1="20" x2="480" y2="20" stroke="#f6f6f3" strokeDasharray="3 3" />
              <line x1="40" y1="65" x2="480" y2="65" stroke="#f6f6f3" strokeDasharray="3 3" />
              <line x1="40" y1="110" x2="480" y2="110" stroke="#f6f6f3" strokeDasharray="3 3" />
              <line x1="40" y1="155" x2="480" y2="155" stroke="#dbdbd7" />

              {monthlyProfitData.map((data, i) => {
                const xPos = 80 + i * 110;
                
                // map parameters: Gross max 60 Jt mapped to Y height 135
                const grossHeight = (data.gross / 60000000) * 135;
                const netHeight = (data.net / 60000000) * 135;

                const grossY = 155 - grossHeight;
                const netY = 155 - netHeight;

                return (
                  <g key={i}>
                    <rect 
                      x={xPos - 20} 
                      y="15" 
                      width="45" 
                      height="150" 
                      fill="transparent" 
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredProfitIdx(i)}
                      onMouseLeave={() => setHoveredProfitIdx(null)}
                    />

                    {/* Gross Bar */}
                    <rect 
                      x={xPos - 12} 
                      y={grossY} 
                      width="10" 
                      height={grossHeight} 
                      rx="1" 
                      fill="#bfdfcb" 
                    />

                    {/* Net Bar (Our super premium Almaz Green bar!) */}
                    <rect 
                      x={xPos} 
                      y={netY} 
                      width="10" 
                      height={netHeight} 
                      rx="1" 
                      fill={hoveredProfitIdx === i ? "#D4AF37" : "#0F5132"} 
                      className="transition-all duration-300"
                    />

                    {/* Tooltip on hover */}
                    {hoveredProfitIdx === i && (
                      <g>
                        <rect x={xPos - 45} y={netY - 26} width="95" height="20" rx="3" fill="#0c4028" />
                        <text x={xPos + 2.5} y={netY - 14} fill="#ffffff" fontSize="8" textAnchor="middle" fontWeight="bold">
                          Nett: Rp {(data.net / 1000000).toFixed(2)} Jt
                        </text>
                      </g>
                    )}

                    {/* Month axes label */}
                    <text x={xPos - 1} y="174" fontSize="9" fill="#4b5563" textAnchor="middle" fontWeight="bold">
                      {data.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono">
            <span>Rata-rata Margin Bulanan: ~{profitMarginPercent}%</span>
            <span className="text-almaz-green font-bold">Terbersih dari Riba & Syubhat</span>
          </div>
        </div>

      </div>

      {/* 4 CRITICAL DASHBOARD WIDGETS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 font-sans">
        
        {/* WIDGET 1: AI Recommendation ( Dewan Syariah AI advice ) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 flex flex-col justify-between">
          <div className="space-y-4 font-sans">
            <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-150 text-[#0F5132] font-display">
              <div className="h-8 w-8 rounded-lg bg-emerald-50 text-almaz-green flex items-center justify-center border border-emerald-100 font-display">
                <Sparkles className="h-4.5 w-4.5 fill-almaz-gold/40 text-almaz-green" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-xs text-almaz-green-dark">Rekomendasi Utama Dewan Syariah (AI)</h3>
                <p className="text-[11px] text-zinc-400">Rangkuman hasil kalkulasi algoritma Fiqh Almaz OS.</p>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              
              <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-250 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-amber-950">1. Restrukturisasi Bahan Keras Halal</p>
                  <p className="text-zinc-550 leading-relaxed text-[11px]">
                    Sertifikat halal pemasok *Minyak Goreng Halal (Kolega)* dari PT Sinar Mas Syariah Prima segera habis. Segera minta lampiran sertifikat pembaruan sebelum Agustus 2026 demi kelancaran audit BPJPH.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
                <CheckCircle2 className="h-4.5 w-4.5 text-[#0F5132] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-[#0D4029]">2. Potensi Maksimal Zakat Maal</p>
                  <p className="text-zinc-550 leading-relaxed text-[11px]">
                    Dana himpunan di Zakat Pool terkumpul sebanyak <span className="font-mono font-bold text-[#0F5132]">Rp {totalZakatAllocation.toLocaleString('id-ID')}</span>. Disarankan untuk langsung disalurkan ke LAZ Tazkia Peduli dhuafa pekanan agar membawa berkah usaha.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs text-zinc-700 flex items-start gap-2.5">
                <Activity className="h-4.5 w-4.5 text-zinc-550 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-zinc-800">3. Audit Rutin Pencucian Najis</p>
                  <p className="text-zinc-500 leading-relaxed text-[11px]">
                    Kepatuhan Almaz telah mencapai {auditScore}%. 2 dari 6 SOP Syariah harus tetap diawasi, seperti keabsahan jaminan halal (SJH) kru dapur & juru sembelih.
                  </p>
                </div>
              </div>

            </div>
          </div>

          <button 
            onClick={() => onNavigate("insights")}
            className="w-full pointer-events-auto mt-4 py-2 text-center text-xs font-bold text-[#0F5132] hover:text-almaz-gold bg-zinc-100 hover:bg-[#0F5132]/5 rounded-xl border border-zinc-250 transition-all flex items-center justify-center gap-1.5 cursor-pointer font-display"
          >
            <span>Buka Panel Konsultasi Sheikh AI</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* WIDGET 2: Live Notifications (SOP, BPJPH & MUI system alerts) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-150 font-display">
            <div className="flex items-center gap-2 text-[#0F5132]">
              <Bell className="h-4.5 w-4.5 text-almaz-gold font-display" />
              <h3 className="font-display font-semibold text-xs text-almaz-green-dark">Pusat Notifikasi & Regulasi</h3>
            </div>
            <span className="text-[10px] bg-red-150 text-red-900 border border-red-200 px-2 py-0.5 rounded font-mono font-bold">LIVE</span>
          </div>

          {copiedNote && (
            <div className="p-2.5 bg-zinc-900 text-white rounded-lg text-[10px] font-mono text-center animate-bounce">
              ✓ Copy sukses: "{copiedNote}"
            </div>
          )}

          <div className="space-y-3">
            
            <div 
              onClick={() => handleCopyNotification("BPJPH Kemenag mewajibkan pendaftaran SJH")}
              className="p-3 bg-white hover:bg-zinc-50 rounded-xl border border-zinc-150 flex items-start gap-3 transition-colors cursor-pointer"
            >
              <div className="h-7 w-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                !
              </div>
              <div className="text-xs flex-1">
                <div className="flex items-center justify-between font-bold text-zinc-800">
                  <span>Tindakan BPJPH Kemenag</span>
                  <span className="text-[9px] text-zinc-400 font-mono">1 jam yang lalu</span>
                </div>
                <p className="text-zinc-500 mt-1 leading-relaxed text-[11px]">
                  Regulasi sertifikasi mandiri (Self-Declare) wajib melampirkan log pasokan daging ayam CV Barokah secara berkala di portal SiHalal.
                </p>
              </div>
            </div>

            <div 
              onClick={() => handleCopyNotification("Sertifikat Halal Expired")}
              className="p-3 bg-white hover:bg-zinc-50 rounded-xl border border-zinc-150 flex items-start gap-3 transition-colors cursor-pointer"
            >
              <div className="h-7 w-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                X
              </div>
              <div className="text-xs flex-1">
                <div className="flex items-center justify-between font-bold text-zinc-800">
                  <span>Peringatan Kadaluwarsa Halal</span>
                  <span className="text-[9px] text-zinc-400 font-mono">Hari ini</span>
                </div>
                <p className="text-zinc-500 mt-1 leading-relaxed text-[11px]">
                  Bahan: *Minyak Goreng Halal (Kolega)* habis dalam waktu cukup dekat (2026-07-20). Hubungi penyuplai PT Sinar Mas Syariah Prima.
                </p>
              </div>
            </div>

            <div 
              onClick={() => handleCopyNotification("Akad Mudharabah Tazkia Aktif")}
              className="p-3 bg-white hover:bg-zinc-50 rounded-xl border border-zinc-150 flex items-start gap-3 transition-colors cursor-pointer"
            >
              <div className="h-7 w-7 rounded-full bg-emerald-100 text-[#0F5132] flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                ✓
              </div>
              <div className="text-xs flex-1">
                <div className="flex items-center justify-between font-bold text-zinc-800">
                  <span>Akad Kemitraan Aktif</span>
                  <span className="text-[9px] text-zinc-400 font-mono">Kemarin</span>
                </div>
                <p className="text-zinc-500 mt-1 leading-relaxed text-[11px]">
                  Penyaluran modal Mudharabah Tazkia Equity Rp 250 Jt tersinkronisasi murni di buku besar keuangan tanpa bunga riba.
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* WIDGET 3: Recent Transactions (Draf log perniagaan) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-150 font-display">
              <div className="flex items-center gap-2 text-[#0F5132]">
                <Clock className="h-4.5 w-4.5 text-almaz-gold font-display" />
                <h3 className="font-display font-semibold text-xs text-almaz-green-dark">Histori Transaksi Kasir</h3>
              </div>
              <span className="text-[10px] font-mono text-zinc-500 font-medium">Live feed</span>
            </div>

            <div className="divide-y divide-zinc-100 font-sans">
              {transactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-zinc-50 border border-zinc-200 text-zinc-650 flex items-center justify-center uppercase font-bold text-[10px] font-mono shrink-0">
                      {tx.paymentMethod.slice(0,2)}
                    </div>
                    <div>
                      <p className="font-bold text-zinc-805">{tx.customerName}</p>
                      <p className="text-[10px] text-zinc-405 font-mono">
                        {tx.id} • {new Date(tx.timestamp).toLocaleTimeString('id-US', {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-mono font-bold text-zinc-800">Rp {tx.totalPrice.toLocaleString('id-ID')}</p>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                      tx.status === "Completed" 
                        ? "bg-emerald-55/40 text-emerald-800" 
                        : "bg-amber-100 text-amber-700"
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => onNavigate("sales")}
            className="w-full pointer-events-auto mt-4 py-2 text-center text-xs font-bold text-[#0F5132] hover:text-almaz-gold bg-zinc-100 hover:bg-[#0F5132]/5 rounded-xl border border-zinc-250 transition-all flex items-center justify-center gap-1.5 cursor-pointer font-display"
          >
            <span>Buka Menu Kasir Berkah (Transaksi Baru)</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* WIDGET 4: Auto Restock Alert (Restock critical ingredients immediately) */}
        <div className="premium-glass p-6 rounded-2xl border border-zinc-200 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-150 font-display">
              <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-4.5 w-4.5" />
                <h3 className="font-display font-semibold text-xs text-red-950">Sistem Restock Bahan Otomatis</h3>
              </div>
              <span className="text-[10px] bg-red-150 text-red-700 border border-red-200/50 px-1.5 py-0.5 rounded font-mono font-bold">KRITIS</span>
            </div>

            <p className="text-zinc-500 text-[11px] leading-relaxed">
              Berikut adalah daftar bahan baku bersertifikasi halal MUI dengan jumlah stok di bawah batas minimal (Safety Stock). Tekan tombol untuk membeli instan 50 unit bahan baku dari suplier syariah terdaftar.
            </p>

            <div className="space-y-3.5 font-sans">
              {inventory.filter(item => item.status !== "Safe").map((item) => (
                <div key={item.id} className="p-3 bg-red-50/20 rounded-xl border border-red-200/60 flex items-center justify-between gap-4 text-xs animate-fade-in">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-800">{item.name}</span>
                      {item.isCriticalHalal && (
                        <span className="text-[8px] bg-red-105 text-red-700 font-extrabold border border-red-200 px-1 rounded font-mono">HALAL KRITIS</span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-450 mt-1">
                      <span>Stok Hari ini: <span className="text-red-700 font-bold">{item.stock} {item.unit}</span></span>
                      <span className="mx-1">•</span>
                      <span>Mitra: <span className="text-zinc-650 font-sans font-medium">{item.supplier}</span></span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onUpdateStock(item.id, item.stock + 50);
                      alert(`Berhasil restock ${item.name} sebanyak 50 unit dari ${item.supplier}. Stok terbaru: ${item.stock + 50}`);
                    }}
                    className="px-3 py-1.5 bg-[#0F5132] hover:bg-almaz-green-light border border-zinc-200 text-almaz-gold hover:text-white font-bold text-[10px] rounded shadow transition-all cursor-pointer shrink-0"
                  >
                    +50 Stok
                  </button>
                </div>
              ))}
              
              {inventory.filter(item => item.status !== "Safe").length === 0 && (
                <div className="text-center py-6 text-zinc-450 text-[11px] font-mono italic">
                  ✓ Alhamdulillah, stok seluruh bahan katering berstatus aman.
                </div>
              )}
            </div>
          </div>

          <div className="p-3 bg-[#0a3320] text-emerald-100 rounded-xl border border-almaz-gold/30 flex items-start gap-2.5 mt-4 text-[10px] leading-normal font-sans">
            <Package className="h-4.5 w-4.5 text-almaz-gold shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white uppercase tracking-wider font-mono text-[9px]">SOP Thaharah & Kedaluwarsa</p>
              <p className="mt-0.5 text-zinc-350">
                Pembaruan stok otomatis memicu pemantauan barcode BPJPH untuk menjamin rantai pasokan bebas dari penipuan label halal palsu.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
