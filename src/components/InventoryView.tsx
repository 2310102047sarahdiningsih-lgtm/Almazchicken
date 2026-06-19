import React, { useState, useEffect, useMemo } from "react";
import { InventoryItem } from "../types";
import { 
  Boxes, 
  Plus, 
  Minus,
  ShieldAlert, 
  Check, 
  Calendar, 
  ArrowUp,
  AlertTriangle,
  FileCheck,
  Cpu,
  RefreshCw,
  TrendingUp,
  Truck,
  Users,
  Search,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Info,
  DollarSign
} from "lucide-react";

interface InventoryProps {
  inventory: InventoryItem[];
  onAddInventoryItem: (newItem: InventoryItem) => void;
  onUpdateStock: (id: string, newAmount: number) => void;
}

interface EnrichedInventoryItem extends InventoryItem {
  category: string;
  minStock: number;
}

interface PurchaseLog {
  id: string;
  timestamp: string;
  itemName: string;
  quantity: number;
  unit: string;
  supplier: string;
  cost: number;
  type: "Auto" | "Manual";
  status: "Completed" | "In Transit" | "Awaiting Payment";
}

// Predefined categories & minimum stock limits for initial seed items
const CATEGORY_MAP: Record<string, string> = {
  inv1: "Ayam & Daging",
  inv2: "Minyak & Lemak",
  inv3: "Bumbu & Rempah",
  inv4: "Bahan Pelengkap",
  inv5: "Karbohidrat"
};

const MIN_STOCK_MAP: Record<string, number> = {
  inv1: 100,
  inv2: 25,
  inv3: 30,
  inv4: 20,
  inv5: 10
};

export default function InventoryView({ inventory, onAddInventoryItem, onUpdateStock }: InventoryProps) {
  // Local form states
  const [name, setName] = useState("");
  const [stock, setStock] = useState(50);
  const [unit, setUnit] = useState("kg");
  const [supplier, setSupplier] = useState("");
  const [halalMUIID, setHalalMUIID] = useState("");
  const [halalMUIDate, setHalalMUIDate] = useState("2028-12-31");
  const [isCriticalHalal, setIsCriticalHalal] = useState(false);
  const [customMinStock, setCustomMinStock] = useState(15);
  const [customCategory, setCustomCategory] = useState("Ayam & Daging");

  // Filtering states
  const [filterType, setFilterType] = useState<'all' | 'critical' | 'low' | 'out'>('all');
  const [searchTerm, setSearchTerm] = useState("");

  // Auto-Restock control state
  const [isAutoRestockEnabled, setIsAutoRestockEnabled] = useState(true);
  const [autoTriggeredIds, setAutoTriggeredIds] = useState<Record<string, boolean>>({});
  const [autoRestockAlert, setAutoRestockAlert] = useState<string | null>(null);

  // Purchase History State
  const [purchaseLogs, setPurchaseLogs] = useState<PurchaseLog[]>([
    { id: "PO-20260618-001", timestamp: "2026-06-18 06:15", itemName: "Ayam Segar Potong (Karkas 0.9kg)", quantity: 150, unit: "ekor", supplier: "CV Barokah Poultry Syariah", cost: 5250000, type: "Auto", status: "Completed" },
    { id: "PO-20260618-002", timestamp: "2026-06-18 07:32", itemName: "Kurma Ajwa Organik Madinah", quantity: 30, unit: "kg", supplier: "Importir Timur Tengah Berkah", cost: 3600000, type: "Manual", status: "In Transit" },
    { id: "PO-20260617-010", timestamp: "2026-06-17 14:10", itemName: "Minyak Goreng Halal (Kolega)", quantity: 50, unit: "jerigen 20L", supplier: "PT Sinar Mas Syariah Prima", cost: 8500000, type: "Auto", status: "Completed" }
  ]);

  // Supplier Monitoring State
  const [suppliers] = useState([
    { name: "CV Barokah Poultry Syariah", rating: 5.0, category: "Daging", halalStatus: "Valid", shipmentStatus: "Tepat Waktu", compliance: 100 },
    { name: "PT Sinar Mas Syariah Prima", rating: 4.2, category: "Minyak & Lemak", halalStatus: "Hampir Exp (1 Bln)", shipmentStatus: "Terlambat (Wajar)", compliance: 85 },
    { name: "Almaz Central Kitchen & Formulation", rating: 5.0, category: "Rempah & Formula", halalStatus: "Valid", shipmentStatus: "Tepat Waktu", compliance: 100 },
    { name: "Koperasi Tani Berkah Bogor", rating: 4.8, category: "Pertanian", halalStatus: "Valid", shipmentStatus: "Tepat Waktu", compliance: 95 }
  ]);

  // Highlight graph state
  const [selectedChartItem, setSelectedChartItem] = useState<'Ayam' | 'Minyak' | 'Bumbu'>('Ayam');

  // Local storage for custom additions of categories and thresholds
  const [customMetadata, setCustomMetadata] = useState<Record<string, { category: string, minStock: number }>>({});

  // Unified items mapper to ensure compatibility and enriched attributes
  const enrichedInventory = useMemo((): EnrichedInventoryItem[] => {
    return inventory.map(item => {
      const metadata = customMetadata[item.id] || {
        category: CATEGORY_MAP[item.id] || "Bahan Pelengkap",
        minStock: MIN_STOCK_MAP[item.id] || 15
      };
      return {
        ...item,
        category: metadata.category,
        minStock: metadata.minStock
      };
    });
  }, [inventory, customMetadata]);

  // Auto-Restock Trigger Engine
  useEffect(() => {
    if (!isAutoRestockEnabled) return;

    // Check if any item falls below minimum restock
    enrichedInventory.forEach(item => {
      if (item.stock <= item.minStock && !autoTriggeredIds[item.id]) {
        // Prevent infinite fire
        setAutoTriggeredIds(prev => ({ ...prev, [item.id]: true }));

        // Determine ordering amount (replenish up to minStock + 75 units)
        const orderQty = Math.max(50, (item.minStock * 2) - item.stock);
        const orderCost = orderQty * (item.id === "inv1" ? 35000 : item.id === "inv2" ? 170000 : 45000);

        // Prepend purchase log
        const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
        const newPOID = `PO-AUTO-${Math.floor(1000 + Math.random() * 9000)}`;
        
        const newLog: PurchaseLog = {
          id: newPOID,
          timestamp,
          itemName: item.name,
          quantity: orderQty,
          unit: item.unit,
          supplier: item.supplier,
          cost: orderCost,
          type: "Auto",
          status: "In Transit"
        };
        
        setPurchaseLogs(prev => [newLog, ...prev]);
        
        // Show visible feedback toast
        setAutoRestockAlert(`⚡ [AUTO-RESTOCK]: Stok '${item.name}' kritis (${item.stock} ${item.unit}). Mengirim invoice pembelian syariah otomatis ke '${item.supplier}' senilai Rp ${orderCost.toLocaleString("id-ID")}.`);

        // Automatically update stock on master state after 4 seconds (simulating delivery courier)
        setTimeout(() => {
          onUpdateStock(item.id, item.stock + orderQty);
          // Mark completed in logs
          setPurchaseLogs(currentLogs => 
            currentLogs.map(log => log.id === newPOID ? { ...log, status: "Completed" } : log)
          );
          // Clear auto-triggered locked status when stock is successfully refilled
          setAutoTriggeredIds(prev => {
            const next = { ...prev };
            delete next[item.id];
            return next;
          });
        }, 4000);
      }
    });
  }, [enrichedInventory, isAutoRestockEnabled, autoTriggeredIds, onUpdateStock]);

  // Summarized metrics
  const cardsMetrics = useMemo(() => {
    let totalItemsStock = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    
    enrichedInventory.forEach(item => {
      totalItemsStock += item.stock;
      if (item.stock === 0) {
        outOfStockCount++;
      } else if (item.stock <= item.minStock) {
        lowStockCount++;
      }
    });

    const activeTransitSupplies = purchaseLogs.filter(log => log.status === "In Transit").length;

    return {
      totalStock: totalItemsStock,
      lowStock: lowStockCount,
      outOfStock: outOfStockCount,
      incomingSupplies: activeTransitSupplies
    };
  }, [enrichedInventory, purchaseLogs]);

  // Handler to add a new inventory item
  const handleAddNewItem = () => {
    if (!name || !supplier) return;

    const newId = `inv${inventory.length + 1}`;
    
    // Save to custom metadata
    setCustomMetadata(prev => ({
      ...prev,
      [newId]: {
        category: customCategory,
        minStock: customMinStock
      }
    }));

    let status: InventoryItem["status"] = 'Safe';
    if (stock === 0) status = 'Out of Stock';
    else if (stock <= customMinStock) status = 'Low Stock';

    const newItem: InventoryItem = {
      id: newId,
      name,
      stock,
      unit,
      status,
      supplier,
      halalMUIID: halalMUIID.trim() || `LPPOM-${Math.floor(1000000000 + Math.random() * 8999999999)}`,
      halalMUIDate,
      isCriticalHalal
    };

    onAddInventoryItem(newItem);

    // Reset Form
    setName("");
    setSupplier("");
    setHalalMUIID("");
    setIsCriticalHalal(false);
  };

  // Handler to trigger real-time stock adjustment
  const handleAdjustStock = (itemId: string, currentStock: number, delta: number) => {
    const nextVal = Math.max(0, currentStock + delta);
    onUpdateStock(itemId, nextVal);
  };

  // Filter and search computation
  const filteredAndSearchedInventory = useMemo(() => {
    return enrichedInventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            item.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!matchesSearch) return false;

      if (filterType === 'critical') return item.isCriticalHalal;
      if (filterType === 'low') return item.stock > 0 && item.stock <= item.minStock;
      if (filterType === 'out') return item.stock === 0;
      return true;
    });
  }, [enrichedInventory, filterType, searchTerm]);

  // Standard interactive 7-day trend values dataset for main components
  const graphTrends = {
    Ayam: [
      { day: "Sen", stock: 120, refill: 0 },
      { day: "Sel", stock: 245, refill: 150 }, // Refilled here
      { day: "Rab", stock: 180, refill: 0 },
      { day: "Kam", stock: 130, refill: 0 },
      { day: "Jum", stock: 90, refill: 0 }, // Critical limit reached
      { day: "Sab", stock: 240, refill: 150 }, // Auto restocked
      { day: "Min", stock: 215, refill: 0 }
    ],
    Minyak: [
      { day: "Sen", stock: 35, refill: 0 },
      { day: "Sel", stock: 28, refill: 0 },
      { day: "Rab", stock: 20, refill: 0 }, // Low Stock Limit
      { day: "Kam", stock: 70, refill: 50 }, // Restocked
      { day: "Jum", stock: 64, refill: 0 },
      { day: "Sab", stock: 55, refill: 0 },
      { day: "Min", stock: 48, refill: 0 }
    ],
    Bumbu: [
      { day: "Sen", stock: 40, refill: 0 },
      { day: "Sel", stock: 35, refill: 0 },
      { day: "Rab", stock: 85, refill: 50 }, // Refilled
      { day: "Kam", stock: 78, refill: 0 },
      { day: "Jum", stock: 70, refill: 0 },
      { day: "Sab", stock: 61, refill: 0 },
      { day: "Min", stock: 54, refill: 0 }
    ]
  };

  // Simple SVG renderer for line chart based on active selection
  const activeTrendsDataset = graphTrends[selectedChartItem];
  const chartWidth = 560;
  const chartHeight = 160;
  const chartPadding = 30;

  const chartPoints = useMemo(() => {
    const vals = activeTrendsDataset.map(d => d.stock);
    const minVal = 0;
    const maxVal = Math.max(...vals, 100) * 1.1; // scaling factor
    const range = maxVal - minVal;

    const xCoords = activeTrendsDataset.map((_, i) => chartPadding + (i * (chartWidth - chartPadding * 2) / (activeTrendsDataset.length - 1)));
    const yCoords = activeTrendsDataset.map(d => chartHeight - chartPadding - ((d.stock - minVal) / range * (chartHeight - chartPadding * 2)));

    let pathD = `M ${xCoords[0]} ${yCoords[0]}`;
    for (let i = 1; i < xCoords.length; i++) {
      pathD += ` L ${xCoords[i]} ${yCoords[i]}`;
    }

    const areaD = `${pathD} L ${xCoords[xCoords.length - 1]} ${chartHeight - chartPadding} L ${xCoords[0]} ${chartHeight - chartPadding} Z`;

    return { xCoords, yCoords, pathD, areaD, maxVal };
  }, [activeTrendsDataset]);

  return (
    <div className="space-y-8 animate-fade-in text-zinc-900 pb-12">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-150 pb-5">
        <div>
          <h2 className="font-display font-black text-2xl text-almaz-green-dark tracking-tight">Manajemen Inventory Berkah</h2>
          <p className="text-xs text-zinc-500 mt-1">
            Optimasi logistik dapur halal terintegrasi. Pantau tingkat bahan baku kritis, picu order instan, dan kelola suplier syariah secara thoyyib.
          </p>
        </div>

        {/* Smart Restock Status control toggler */}
        <div className="flex items-center gap-2.5 bg-white p-2 rounded-xl border border-zinc-200 shadow-sm">
          <div className="p-1 px-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 font-mono text-[9px] font-extrabold uppercase">
            <Cpu className="h-3 w-3 animate-pulse text-emerald-600" />
            <span>AI Auto-Restock</span>
          </div>
          <button 
            onClick={() => setIsAutoRestockEnabled(!isAutoRestockEnabled)}
            className={`w-12 h-6 rounded-full p-0.5 transition-all outline-none duration-300 relative font-semibold text-[9px] ${isAutoRestockEnabled ? 'bg-[#0F5132]' : 'bg-zinc-300'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-all shadow-md flex items-center justify-center font-bold text-[8px] ${isAutoRestockEnabled ? 'translate-x-6 text-[#0F5132]' : 'translate-x-0 text-zinc-400'}`}>
              {isAutoRestockEnabled ? "ON" : "OFF"}
            </div>
          </button>
        </div>
      </div>

      {/* Auto Restock Toast Event Alert */}
      {autoRestockAlert && (
        <div className="p-4 bg-emerald-50 text-emerald-950 rounded-2xl border border-emerald-300 flex items-center justify-between gap-3 animate-fade-in shadow-md">
          <div className="flex items-start gap-2.5 text-xs">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Protokol Penambahan Otomatis Aktif</p>
              <p className="text-zinc-650 text-[11px] mt-0.5">{autoRestockAlert}</p>
            </div>
          </div>
          <button 
            onClick={() => setAutoRestockAlert(null)}
            className="text-xs text-emerald-700 hover:text-emerald-900 font-bold hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Info Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Stock */}
        <div className="p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm text-left flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-zinc-450 uppercase font-mono tracking-wider font-bold">Total Volume Stok</span>
            <p className="font-display font-black text-xl text-zinc-900">{cardsMetrics.totalStock}</p>
            <span className="text-[9px] text-zinc-400 block font-normal">Akumulasi seluruh bahan pokok</span>
          </div>
          <div className="p-3 bg-zinc-50 border border-zinc-200 text-zinc-600 rounded-xl shrink-0">
            <Boxes className="h-5 w-5" />
          </div>
        </div>

        {/* Card 2: Low Stock */}
        <div className="p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm text-left flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-amber-600 uppercase font-mono tracking-wider font-bold">Stok Menipis</span>
            <p className="font-display font-black text-xl text-amber-700">{cardsMetrics.lowStock}</p>
            <span className="text-[9px] text-zinc-450 block font-normal">Di bawah batas pengaman (min)</span>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-600 rounded-xl shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        {/* Card 3: Out of Stock */}
        <div className="p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm text-left flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-red-600 uppercase font-mono tracking-wider font-bold">Stok Kosong</span>
            <p className="font-display font-black text-xl text-red-700">{cardsMetrics.outOfStock}</p>
            <span className="text-[9px] text-zinc-450 block font-normal">Operasional terancam terganggu</span>
          </div>
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl shrink-0">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>

        {/* Card 4: Incoming Supplies */}
        <div className="p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm text-left flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-indigo-650 uppercase font-mono tracking-wider font-bold">Pengiriman Masuk</span>
            <p className="font-display font-black text-xl text-indigo-700">{cardsMetrics.incomingSupplies}</p>
            <span className="text-[9px] text-emerald-600 block font-medium flex items-center gap-0.5">
              <Truck className="h-2.5 w-2.5 inline" /> {purchaseLogs.filter(l => l.status === "In Transit").length} Sedang Transit
            </span>
          </div>
          <div className="p-3 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-xl shrink-0">
            <Truck className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Grid: Graph Trends and Form Register */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph Tren Persediaan */}
        <div className="lg:col-span-2 premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-3">
            <div>
              <h3 className="font-display font-bold text-sm text-zinc-850">Grafik Tren Persediaan (7 Hari Terakhir)</h3>
              <p className="text-[11px] text-zinc-400">Log fluktuasi level bahan, proses pemakaian koki, dan siklus auto-refill.</p>
            </div>

            {/* Selection chips to show trends */}
            <div className="flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-220 text-[10px] font-bold">
              <button 
                onClick={() => setSelectedChartItem("Ayam")}
                className={`px-2.5 py-1.5 rounded transition-all cursor-pointer ${selectedChartItem === "Ayam" ? "bg-white text-[#0F5132] shadow-xs" : "text-zinc-500"}`}
              >
                🐔 Ayam Segar
              </button>
              <button 
                onClick={() => setSelectedChartItem("Minyak")}
                className={`px-2.5 py-1.5 rounded transition-all cursor-pointer ${selectedChartItem === "Minyak" ? "bg-white text-[#0F5132] shadow-xs" : "text-zinc-500"}`}
              >
                🧴 Minyak 20L
              </button>
              <button 
                onClick={() => setSelectedChartItem("Bumbu")}
                className={`px-2.5 py-1.5 rounded transition-all cursor-pointer ${selectedChartItem === "Bumbu" ? "bg-white text-[#0F5132] shadow-xs" : "text-zinc-500"}`}
              >
                🧂 Bumbu Marinade
              </button>
            </div>
          </div>

          {/* Render SVG Line Chart */}
          <div className="py-2.5 relative">
            <svg 
              className="w-full h-40 bg-zinc-50/50 border border-dashed border-zinc-150 rounded-xl"
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            >
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F5132" stopOpacity="0.2"/>
                  <stop offset="100%" stopColor="#0F5132" stopOpacity="0"/>
                </linearGradient>
              </defs>

              {/* Grid Guide lines */}
              <line x1={chartPadding} y1={25} x2={chartWidth - chartPadding} y2={25} stroke="#e4e4e7" strokeWidth="1" strokeDasharray="3 3"/>
              <line x1={chartPadding} y1={65} x2={chartWidth - chartPadding} y2={65} stroke="#e4e4e7" strokeWidth="1" strokeDasharray="3 3"/>
              <line x1={chartPadding} y1={105} x2={chartWidth - chartPadding} y2={105} stroke="#e4e4e7" strokeWidth="1" strokeDasharray="3 3"/>

              {/* Area Under Curve Fill */}
              <path d={chartPoints.areaD} fill="url(#chartGrad)" />

              {/* Curve Line */}
              <path d={chartPoints.pathD} fill="none" stroke="#0F5132" strokeWidth="3" strokeLinecap="round" />

              {/* Highlight Points Circles */}
              {activeTrendsDataset.map((d, i) => (
                <g key={i} className="group cursor-crosshair">
                  <circle 
                    cx={chartPoints.xCoords[i]} 
                    cy={chartPoints.yCoords[i]} 
                    r="4.5" 
                    fill={d.refill > 0 ? "#f59e0b" : "#0F5132"} 
                    stroke="white" 
                    strokeWidth="1.5"
                  />
                  {/* labels labels */}
                  <text 
                    x={chartPoints.xCoords[i]} 
                    y={chartPadding + 112} 
                    textAnchor="middle" 
                    className="fill-zinc-400 font-mono text-[9px] font-bold"
                  >
                    {d.day}
                  </text>
                  
                  {/* Stock Pop */}
                  <text 
                    x={chartPoints.xCoords[i]} 
                    y={chartPoints.yCoords[i] - 9} 
                    textAnchor="middle" 
                    className="fill-zinc-700 font-mono font-black text-[8px]"
                  >
                    {d.stock}
                  </text>

                  {/* Refill trigger annotation */}
                  {d.refill > 0 && (
                    <text 
                      x={chartPoints.xCoords[i]} 
                      y={chartPoints.yCoords[i] + 13} 
                      textAnchor="middle" 
                      className="fill-amber-600 font-sans font-extrabold text-[7px]"
                    >
                      +{d.refill} REFILL
                    </text>
                  )}
                </g>
              ))}
            </svg>

            <span className="absolute bottom-10 left-3 px-2 py-0.5 bg-zinc-150 rounded text-[8px] text-zinc-500 font-mono">
              Sumbu Y: Tingkat Stok ({selectedChartItem === "Ayam" ? "ekor" : selectedChartItem === "Minyak" ? "jerigen" : "kg"})
            </span>
          </div>

          <div className="flex items-center gap-1.5 p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl text-zinc-650 text-[11px] leading-normal mt-1">
            <Info className="h-4.5 w-4.5 text-[#0F5132] shrink-0" />
            <p className="font-sans">
              Setiap kali grafik mendeteksi penurunan hingga titik krusial, **AI Auto-Restock** langsung menginstruksikan order aman bertempo kepada penyuplai berlisensi.
            </p>
          </div>
        </div>

        {/* Form Register Bahan Baku */}
        <div className="premium-glass p-5 rounded-2xl border border-almaz-green/10 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-150">
              <Plus className="h-5 w-5 text-[#0F5132]" />
              <h3 className="font-display font-semibold text-sm text-almaz-green-dark">Registrasi Bahan Baku Baru</h3>
            </div>

            <div className="space-y-3.5 mt-4 text-[11px]">
              <div>
                <label className="block text-zinc-500 font-black mb-1">Nama Bahan Baku</label>
                <input 
                  type="text" 
                  placeholder="Contoh: Tepung Soka Barokah" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-zinc-500 font-black mb-1">Pilih Kategori</label>
                  <select 
                    value={customCategory} 
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full px-2.5 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none cursor-pointer focus:ring-1 focus:ring-almaz-green"
                  >
                    <option value="Ayam & Daging">Ayam & Daging</option>
                    <option value="Minyak & Lemak">Minyak & Lemak</option>
                    <option value="Bumbu & Rempah">Bumbu & Rempah</option>
                    <option value="Karbohidrat">Karbohidrat</option>
                    <option value="Bahan Pelengkap">Bahan Pelengkap</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-500 font-black mb-1">Penyuplai Berkah</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: PT Tepung Bogor" 
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="col-span-1">
                  <label className="block text-zinc-500 font-black mb-1 text-[11px]">Stok Awal</label>
                  <input 
                    type="number" 
                    value={stock}
                    onChange={(e) => setStock(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none font-mono"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-zinc-500 font-black mb-1 text-[11px]">Batas Minim</label>
                  <input 
                    type="number" 
                    value={customMinStock}
                    onChange={(e) => setCustomMinStock(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none font-mono text-red-650 font-bold"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-zinc-500 font-black mb-1 text-[11px]">Unit Satuan</label>
                  <input 
                    type="text" 
                    value={unit} 
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-zinc-500 font-black mb-1">Nomor Halal LPPOM</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: LPPOM-001038" 
                    value={halalMUIID}
                    onChange={(e) => setHalalMUIID(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-zinc-500 font-black mb-1">Exp Halal MUI</label>
                  <input 
                    type="date" 
                    value={halalMUIDate} 
                    onChange={(e) => setHalalMUIDate(e.target.value)}
                    className="w-full px-2 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-sans outline-none"
                  />
                </div>
              </div>

              {/* Critical Halal Switch */}
              <div className="flex items-center justify-between p-2.5 bg-rose-50/40 rounded-lg border border-rose-100 text-xs">
                <div className="leading-normal">
                  <p className="font-bold text-rose-950 text-[11px]">Bahan Baku Kritis Halal?</p>
                  <p className="text-[10px] text-zinc-450 mt-0.5">Misalnya daging segar atau sembelihan hewani.</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={isCriticalHalal} 
                  onChange={(e) => setIsCriticalHalal(e.target.checked)}
                  className="h-4.5 w-4.5 text-[#0F5132] accent-[#0F5132]"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleAddNewItem}
            disabled={!name || !supplier}
            className="w-full py-2.5 bg-[#0F5132] hover:bg-[#0c4028] disabled:bg-zinc-250 disabled:cursor-not-allowed disabled:text-zinc-400 text-almaz-gold font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4 shadow"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Simpan & Daftarkan Bahan Baku</span>
          </button>
        </div>

      </div>

      {/* Main Table: Bahan Baku List with Real-time Updates */}
      <div className="space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-black text-base text-almaz-green-dark flex items-center gap-2">
              <Boxes className="h-5 w-5 text-[#0F5132]" />
              <span>Daftar Logistik Dapur Thoyyiban & Jaminan Mutu</span>
            </h3>
            <p className="text-xs text-zinc-450 mt-0.5">Update dan monitoring jumlah stok secara instan, tepercaya, dan bebas syubhat.</p>
          </div>

          {/* Filtering and Query Search panel */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Cari bahan / suplier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs bg-white border border-zinc-200 rounded-xl outline-none focus:ring-1 focus:ring-almaz-green w-52 font-sans"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200 text-[10.5px] font-bold">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${filterType === 'all' ? 'bg-[#0F5132] text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-800'}`}
              >
                Semua
              </button>
              <button
                onClick={() => setFilterType('critical')}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${filterType === 'critical' ? 'bg-[#0F5132] text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-805'}`}
              >
                Halal Kritis 🛡️
              </button>
              <button
                onClick={() => setFilterType('low')}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${filterType === 'low' ? 'bg-[#0F5132] text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-805'}`}
              >
                Stok Menipis ⚠️
              </button>
              <button
                onClick={() => setFilterType('out')}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${filterType === 'out' ? 'bg-[#0F5132] text-white shadow-xs' : 'text-zinc-500 hover:text-zinc-805'}`}
              >
                Kosong 🛑
              </button>
            </div>

          </div>
        </div>

        {/* Real-time Table */}
        <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/90 shadow">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-150 text-zinc-400 uppercase text-[9.5px] font-mono tracking-wider font-bold">
                  <th className="py-3.5 px-3">Bahan Baku (Nama & Kategori)</th>
                  <th className="py-3.5 px-3">Sertifikat Halal MUI (ID Log)</th>
                  <th className="py-3.5 px-3 text-center">Minimum Standard</th>
                  <th className="py-3.5 px-3">Penyuplai Berkah</th>
                  <th className="py-3.5 px-3 text-center">Status</th>
                  <th className="py-3.5 px-3 text-center">Stok Saat Ini (Real-Time Edit)</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSearchedInventory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-zinc-400 font-sans italic text-xs">
                      Tidak ada bahan baku yang cocok dengan penyaringan pencarian Anda. Try another query!
                    </td>
                  </tr>
                ) : (
                  filteredAndSearchedInventory.map((item) => {
                    // Decide status badge styling
                    const isOutOfStock = item.stock === 0;
                    const isLowStock = item.stock > 0 && item.stock <= item.minStock;
                    
                    let statusLabel = "Aman ✨";
                    let statusColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
                    if (isOutOfStock) {
                      statusLabel = "Kosong 🛑";
                      statusColor = "bg-rose-50 text-rose-700 border-rose-250";
                    } else if (isLowStock) {
                      statusLabel = "Menipis ⚠️";
                      statusColor = "bg-amber-50 text-amber-700 border-amber-200";
                    }

                    return (
                      <tr key={item.id} className="border-b border-zinc-100 hover:bg-[#fcfcfa] transition-all">
                        {/* Name & Category */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            <div>
                              <div className="font-sans font-black text-zinc-900 text-[12.5px] leading-tight flex items-center gap-1.5">
                                {item.name}
                                {item.isCriticalHalal && (
                                  <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-mono text-[7.5px] font-extrabold uppercase">
                                    MUTU KRITIS
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-zinc-400 font-bold block mt-0.5">{item.category}</span>
                            </div>
                          </div>
                        </td>

                        {/* MUI ID & Expiration */}
                        <td className="py-3.5 px-3 font-mono">
                          <div className="text-[10.5px] text-zinc-650 select-all font-bold">{item.halalMUIID}</div>
                          <span className="text-[9.5px] text-zinc-400 block mt-0.5">Exp: {item.halalMUIDate}</span>
                        </td>

                        {/* Minimum stock standard */}
                        <td className="py-3.5 px-3 text-center font-mono font-bold text-zinc-500">
                          {item.minStock} <span className="font-sans font-normal text-[10px] text-zinc-400">{item.unit}</span>
                        </td>

                        {/* Supplier */}
                        <td className="py-3.5 px-3 font-medium text-zinc-650">
                          {item.supplier}
                        </td>

                        {/* Status Label badge */}
                        <td className="py-3.5 px-3 text-center">
                          <span className={`inline-block px-2 py-1 rounded-full text-[9px] font-extrabold uppercase border tracking-wider leading-none ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </td>

                        {/* Stock Adjustment Real-time controls */}
                        <td className="py-3.5 px-3 text-center">
                          <div className="inline-flex items-center gap-1 bg-zinc-50 p-1 border border-zinc-200 rounded-xl shadow-xs">
                            <button 
                              onClick={() => handleAdjustStock(item.id, item.stock, -5)}
                              className="p-1 px-2.5 bg-white hover:bg-zinc-100 text-zinc-600 rounded bg-zinc-50 border border-zinc-200 font-semibold cursor-pointer select-none"
                              title="Kurangi 5 unit"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            
                            <input 
                              type="number"
                              value={item.stock}
                              onChange={(e) => onUpdateStock(item.id, Math.max(0, parseInt(e.target.value) || 0))}
                              className="w-12 text-center bg-transparent text-xs font-mono font-bold outline-none text-zinc-800"
                            />
                            <span className="text-[9.5px] text-zinc-400 font-medium pr-1.5">{item.unit}</span>

                            <button 
                              onClick={() => handleAdjustStock(item.id, item.stock, 5)}
                              className="p-1 px-2.5 bg-white hover:bg-zinc-100 text-zinc-650 rounded bg-zinc-50 border border-zinc-200 font-semibold cursor-pointer select-none"
                              title="Tambah 5 unit"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Grid: Feature Supplier Monitoring & Riwayat Pembelian */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Monitoring Supplier Panel (col-span-1) */}
        <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/90 shadow-sm space-y-4">
          <div>
            <h3 className="font-display font-semibold text-sm text-zinc-850 flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-[#0F5132]" />
              <span>Pemantauan Mitra Penyuplai (Syariah)</span>
            </h3>
            <p className="text-[10px] text-zinc-400">Verifikasi dokumen registrasi Kemenag dan log ketepatan kurir.</p>
          </div>

          <div className="space-y-3">
            {suppliers.map((s, idx) => (
              <div key={idx} className="p-3 bg-zinc-50/70 border border-zinc-220 rounded-xl space-y-1.5 text-xs hover:border-zinc-300 transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-zinc-850 text-[11px] leading-tight block">{s.name}</h4>
                    <span className="text-[9px] text-zinc-400 font-medium mt-0.5 block">Sektor: {s.category}</span>
                  </div>
                  {/* Rating indicator */}
                  <span className="font-mono text-[9px] font-black text-amber-600 bg-amber-50 px-1.5 rounded-full border border-amber-100">
                    ⭐ {s.rating.toFixed(1)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[9px] pt-1.5 border-t border-zinc-200/50">
                  <div>
                    <span className="text-zinc-450 block uppercase font-bold font-mono">Reg BPJPH Halal</span>
                    <span className={`font-bold ${s.halalStatus === "Valid" ? "text-emerald-700" : "text-amber-700"}`}>
                      {s.halalStatus}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-450 block uppercase font-bold font-mono">Layanan Kurir</span>
                    <span className={`font-bold ${s.shipmentStatus === "Tepat Waktu" ? "text-emerald-700" : "text-rose-700"}`}>
                      {s.shipmentStatus}
                    </span>
                  </div>
                </div>

                {/* score bar */}
                <div className="space-y-0.5 mt-1 text-[8.5px]">
                  <div className="flex justify-between font-mono font-medium text-zinc-450">
                    <span>Aturan Kepatuhan Thoyyib</span>
                    <span>{s.compliance}%</span>
                  </div>
                  <div className="w-full bg-zinc-200 h-1 rounded-full overflow-hidden">
                    <div className="bg-[#0F5132] h-full" style={{ width: `${s.compliance}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Riwayat Pembelian (Purchase History Log) */}
        <div className="lg:col-span-2 premium-glass p-5 rounded-2xl bg-white border border-zinc-200/90 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
            <div>
              <h3 className="font-display font-semibold text-sm text-zinc-850 flex items-center gap-1.5">
                <Calendar className="h-4.5 w-4.5 text-[#0F5132]" />
                <span>Log Riwayat Pengadaan & Pembelian Bahan (PO)</span>
              </h3>
              <p className="text-[10px] text-zinc-400 mt-0.5">Catatan pesanan bertempo berdasarkan sistem Murabahah amanah.</p>
            </div>
            
            <button 
              onClick={() => {
                // Prepend dummy historical log as simple action
                const log: PurchaseLog = {
                  id: `PO-${Date.now().toString().slice(-6)}`,
                  timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
                  itemName: "Beras Cianjur Organik",
                  quantity: 15,
                  unit: "karung 50kg",
                  supplier: "Koperasi Tani Berkah Bogor",
                  cost: 3100000,
                  type: "Manual",
                  status: "Completed"
                };
                setPurchaseLogs([log, ...purchaseLogs]);
              }}
              className="text-[9.5px] font-black text-[#0F5132] font-mono uppercase bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg hover:bg-[#0F5132] hover:text-white transition-all cursor-pointer self-start sm:self-auto shadow-xs"
            >
              + Pengadaan Manual
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-150 text-zinc-400 uppercase text-[8.5px] font-mono tracking-wider font-extrabold">
                  <th className="py-2.5 px-1">No PO & Waktu</th>
                  <th className="py-2.5 px-2">Bahan Baku</th>
                  <th className="py-2.5 px-2">Mata Anggaran</th>
                  <th className="py-2.5 px-2 text-right">Volume</th>
                  <th className="py-2.5 px-2 text-center">Tipe Log</th>
                  <th className="py-2.5 px-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {purchaseLogs.map((log) => {
                  let statusBadge = "bg-emerald-50 text-emerald-800 border-emerald-200";
                  if (log.status === "In Transit") {
                    statusBadge = "bg-indigo-50 text-indigo-700 border-indigo-200 animate-pulse";
                  } else if (log.status === "Awaiting Payment") {
                    statusBadge = "bg-amber-50 text-amber-800 border-amber-200";
                  }

                  return (
                    <tr key={log.id} className="border-b border-zinc-100 hover:bg-[#f6f6f3]/30 transition-colors text-[10.5px]">
                      <td className="py-3 px-1 leading-normal font-mono">
                        <div className="font-bold text-zinc-805 select-all">{log.id}</div>
                        <span className="text-[8.5px] text-zinc-400">{log.timestamp}</span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="font-bold text-zinc-800 leading-tight">{log.itemName}</div>
                        <span className="text-[8.5px] text-zinc-450 block truncate">{log.supplier}</span>
                      </td>
                      <td className="py-3 px-2 text-zinc-650 font-mono text-[10px] font-bold">
                        Rp {log.cost.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-bold text-zinc-700">
                        {log.quantity} <span className="font-sans font-normal text-[8.5px] text-zinc-400">{log.unit}</span>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase font-mono border ${log.type === "Auto" ? "bg-purple-50 text-purple-700 border-purple-200" : "bg-zinc-50 text-zinc-600 border-zinc-200"}`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <span className={`inline-block px-2 py-0.5 rounded text-[8.5px] font-extrabold uppercase border ${statusBadge}`}>
                          {log.status === "In Transit" ? "🚚 Transit" : log.status === "Completed" ? "✅ Selesai" : "⏳ Menunggu"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
