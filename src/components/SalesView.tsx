import { useState, useMemo } from "react";
import { SalesItem, Transaction } from "../types";
import { 
  Plus, 
  Minus, 
  Trash2, 
  Receipt, 
  Check, 
  Coins, 
  User, 
  ChevronRight,
  TrendingUp,
  CreditCard,
  Search,
  ShoppingBag,
  Clock,
  Briefcase,
  Users,
  Download,
  Calendar,
  Layers,
  Percent,
  CheckCircle2,
  DollarSign,
  ChevronLeft,
  ArrowRight
} from "lucide-react";

interface SalesProps {
  salesItems: SalesItem[];
  transactions: Transaction[];
  onAddTransaction: (newTx: Transaction) => void;
}

// Programmatic Generator for 35 days of dynamic historical transactions 
// to ensure the dashboard feels robust, alive, and aligns with the current date.
const generateHistoricalData = (items: SalesItem[], now: Date): Transaction[] => {
  const list: Transaction[] = [];
  const paymentMethods: Transaction["paymentMethod"][] = ["Almaz Pay", "Qris Syariah", "Syariah Bank", "Murabahah Cash"];
  
  const customerPool = [
    { name: "Dewi Lestari", segment: "Loyal Members" },
    { name: "Subhan Riyadi", segment: "Keluarga Sakinah" },
    { name: "Siti Aminah", segment: "Keluarga Sakinah" },
    { name: "Lukman Hakim", segment: "Corporate Events" }, 
    { name: "Hendra Wijaya", segment: "Loyal Members" },
    { name: "Slamet Rahardjo", segment: "Online Delivery" },
    { name: "Farhan Shidiq", segment: "Loyal Members" },
    { name: "Aisyah Humaira", segment: "Keluarga Sakinah" },
    { name: "Koperasi Syariah", segment: "Corporate Events" },
    { name: "Bambang Pamungkas", segment: "Online Delivery" },
    { name: "Fatimah Azzahra", segment: "Loyal Members" },
    { name: "Zulfikar Ali", segment: "Corporate Events" },
    { name: "Ibrahim Malik", segment: "Corporate Events" },
    { name: "Maryam El-Yusuf", segment: "Keluarga Sakinah" }
  ];

  // Output 40 distinct mock transactions over the past 35 days
  for (let d = 1; d <= 35; d++) {
    const targetDate = new Date(now.getTime());
    targetDate.setDate(now.getDate() - d);
    
    // Day-of-week volume adjustment: weekend has higher volume
    const dayOfWeek = targetDate.getDay();
    const transactionCount = (dayOfWeek === 0 || dayOfWeek === 6) ? 3 : 1; 

    for (let t = 0; t < transactionCount; t++) {
      // Hour grouping represents restaurant flow
      let hour = 11; // Lunch standard
      if (t === 1) hour = 18; // Dinner standard
      if (t === 2) hour = 13; // Late Lunch
      
      targetDate.setHours(hour, (t * 17) % 60, 0, 0);

      const txId = `TX-${targetDate.getFullYear()}${(targetDate.getMonth()+1).toString().padStart(2,'0')}${targetDate.getDate().toString().padStart(2,'0')}-${100 + d * 3 + t}`;
      
      const randSeed = d + t;
      const primaryItem = items[randSeed % items.length];
      const secondaryItem = items[(randSeed + 3) % items.length];
      
      const qty1 = 1 + (randSeed % 3);
      const qty2 = 1 + (randSeed % 2);

      const itemsList = [{ item: primaryItem, quantity: qty1 }];
      if (randSeed % 2 === 0) {
        itemsList.push({ item: secondaryItem, quantity: qty2 });
      }

      const totalItemPrice = itemsList.reduce((sum, itemRow) => sum + (itemRow.item.price * itemRow.quantity), 0);
      const estimatedMargin = totalItemPrice * 0.35;
      const autoZakatAllocation = Math.round(estimatedMargin * 0.025);

      const customerObj = customerPool[randSeed % customerPool.length];

      list.push({
        id: txId,
        timestamp: targetDate.toISOString(),
        customerName: customerObj.name,
        items: itemsList,
        totalPrice: totalItemPrice,
        paymentMethod: paymentMethods[randSeed % paymentMethods.length],
        zakatAllocation: autoZakatAllocation,
        purificationTax: 0,
        status: "Completed"
      });
    }
  }
  return list;
};

export default function SalesView({ salesItems, transactions, onAddTransaction }: SalesProps) {
  // Navigation Tabs: "pos" (Kasir Cashier Register) | "analytics" (Dashboard Laporan)
  const [activeTab, setActiveTab] = useState<"pos" | "analytics">("analytics");

  // Analytics Filter States
  const [timeframe, setTimeframe] = useState<"harian" | "mingguan" | "bulanan">("mingguan");
  const [searchInvoice, setSearchInvoice] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [tablePage, setTablePage] = useState(1);

  // Cashier State
  const [cart, setCart] = useState<{ item: SalesItem; quantity: number }[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<Transaction["paymentMethod"]>("Qris Syariah");
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'food' | 'beverage' | 'package'>('all');
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);

  // Memoize stable now date reference
  const nowRef = useMemo(() => new Date(), []);

  // Preset 35 days of dynamic historical records
  const historicalDb = useMemo(() => {
    return generateHistoricalData(salesItems, nowRef);
  }, [salesItems, nowRef]);

  // Combine live transactions & historical data
  const combinedTransactions = useMemo(() => {
    return [...transactions, ...historicalDb].sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }, [transactions, historicalDb]);

  // Category Catalog Filtering (POS)
  const filteredCatalogItems = categoryFilter === 'all' 
    ? salesItems 
    : salesItems.filter(item => item.category === categoryFilter);

  // Cart actions
  const addToCart = (item: SalesItem) => {
    const existing = cart.find(i => i.item.id === item.id);
    if (existing) {
      setCart(cart.map(i => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId: string) => {
    const existing = cart.find(i => i.item.id === itemId);
    if (existing && existing.quantity > 1) {
      setCart(cart.map(i => i.item.id === itemId ? { ...i, quantity: i.quantity - 1 } : i));
    } else {
      setCart(cart.filter(i => i.item.id !== itemId));
    }
  };

  const removeAllFromCart = (itemId: string) => {
    setCart(cart.filter(i => i.item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
    setCustomerName("");
  };

  // Checkout Calculations
  const subtotal = cart.reduce((sum, i) => sum + (i.item.price * i.quantity), 0);
  const estimatedProfit = subtotal * 0.35; // 35% net margin
  const autoZakatValue = Math.round(estimatedProfit * 0.025); // 2.5% of net profit is auto zakat

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const clientName = customerName.trim() || "Pelanggan Ummah Almaz";
    
    const newTx: Transaction = {
      id: `TX-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      customerName: clientName,
      items: [...cart],
      totalPrice: subtotal,
      paymentMethod: paymentMethod,
      zakatAllocation: autoZakatValue,
      purificationTax: 0,
      status: "Completed"
    };

    onAddTransaction(newTx);
    setReceiptTx(newTx);
    clearCart();
    
    // Scroll preview
    setTimeout(() => {
      const receiptEl = document.getElementById("receipt-modal");
      if (receiptEl) receiptEl.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // ============================================
  // ANALYTICS & REPORTS COMPUTATIONS
  // ============================================

  // Filter transactions based on date timeframe
  const timeframeFilteredTransactions = useMemo(() => {
    const now = new Date(nowRef.getTime());
    
    return combinedTransactions.filter(tx => {
      const txDate = new Date(tx.timestamp);
      const diffTime = Math.abs(now.getTime() - txDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (timeframe === "harian") {
        return diffDays <= 1 || txDate.toDateString() === now.toDateString();
      } else if (timeframe === "mingguan") {
        return diffDays <= 7;
      } else { // bulanan
        return diffDays <= 30;
      }
    });
  }, [combinedTransactions, timeframe, nowRef]);

  // KPIs Calculations
  const kpis = useMemo(() => {
    const totalRev = timeframeFilteredTransactions.reduce((sum, t) => sum + t.totalPrice, 0);
    const countTx = timeframeFilteredTransactions.length;
    const aov = countTx > 0 ? Math.round(totalRev / countTx) : 0;
    
    // Always calculate Monthly cumulative sales for context
    const monthTx = combinedTransactions.filter(tx => {
      const txDate = new Date(tx.timestamp);
      return txDate.getMonth() === nowRef.getMonth() && txDate.getFullYear() === nowRef.getFullYear();
    });
    const monthlyTotalRev = monthTx.reduce((sum, t) => sum + t.totalPrice, 0);

    return {
      totalRevenue: totalRev,
      monthlySales: monthlyTotalRev,
      averageOrderValue: aov,
      totalTransactions: countTx
    };
  }, [timeframeFilteredTransactions, combinedTransactions, nowRef]);

  // Chart 1: Sales Trend (Interactive Area Chart)
  const salesTrendData = useMemo(() => {
    if (timeframe === "harian") {
      // Group by hours (Morning, Lunch, Afternoon, Dinner, Night)
      const hoursMap = {
        "Pagi (07-10)": 0,
        "Siang (11-13)": 0,
        "Sore (14-16)": 0,
        "Malam (17-20)": 0,
        "Malam Akhir": 0,
      };

      timeframeFilteredTransactions.forEach(tx => {
        const hr = new Date(tx.timestamp).getHours();
        if (hr >= 7 && hr <= 10) hoursMap["Pagi (07-10)"] += tx.totalPrice;
        else if (hr >= 11 && hr <= 13) hoursMap["Siang (11-13)"] += tx.totalPrice;
        else if (hr >= 14 && hr <= 16) hoursMap["Sore (14-16)"] += tx.totalPrice;
        else if (hr >= 17 && hr <= 20) hoursMap["Malam (17-20)"] += tx.totalPrice;
        else hoursMap["Malam Akhir"] += tx.totalPrice;
      });

      return Object.entries(hoursMap).map(([label, value]) => ({ label, value }));
    } else if (timeframe === "mingguan") {
      // Group by last 7 calendar days
      const days = ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const chartPoints: { label: string; value: number; key: number }[] = [];
      
      for (let i = 6; i >= 0; i--) {
        const d = new Date(nowRef.getTime());
        d.setDate(nowRef.getDate() - i);
        chartPoints.push({
          label: days[d.getDay()],
          value: 0,
          key: d.getDate()
        });
      }

      timeframeFilteredTransactions.forEach(tx => {
        const txDate = new Date(tx.timestamp);
        const pt = chartPoints.find(p => p.key === txDate.getDate());
        if (pt) pt.value += tx.totalPrice;
      });

      return chartPoints.map(({ label, value }) => ({ label, value }));
    } else {
      // Bulanan: Group by 4 preceding weeks
      const weeksData = {
        "Pekan 1": 0,
        "Pekan 2": 0,
        "Pekan 3": 0,
        "Pekan 4": 0
      };

      timeframeFilteredTransactions.forEach(tx => {
        const txDate = new Date(tx.timestamp);
        const dayDifference = Math.ceil(Math.abs(nowRef.getTime() - txDate.getTime()) / (1000 * 60 * 60 * 24));
        if (dayDifference <= 7) weeksData["Pekan 4"] += tx.totalPrice;
        else if (dayDifference <= 14) weeksData["Pekan 3"] += tx.totalPrice;
        else if (dayDifference <= 21) weeksData["Pekan 2"] += tx.totalPrice;
        else weeksData["Pekan 1"] += tx.totalPrice;
      });

      return Object.entries(weeksData).map(([label, value]) => ({ label, value }));
    }
  }, [timeframeFilteredTransactions, timeframe, nowRef]);

  // Chart 2: Best Selling Product Ranking
  const bestSellers = useMemo(() => {
    const tally: { [id: string]: { name: string; qty: number; totalRev: number; category: string } } = {};
    
    timeframeFilteredTransactions.forEach(tx => {
      tx.items.forEach(it => {
        if (!tally[it.item.id]) {
          tally[it.item.id] = {
            name: it.item.name,
            qty: 0,
            totalRev: 0,
            category: it.item.category
          };
        }
        tally[it.item.id].qty += it.quantity;
        tally[it.item.id].totalRev += it.item.price * it.quantity;
      });
    });

    return Object.values(tally)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 4); // Top 4
  }, [timeframeFilteredTransactions]);

  // Chart 3: Peak Hours Distributions
  const peakHoursData = useMemo(() => {
    const hoursGroups = {
      "Breakfast (07-10)": 0,
      "Lunch Rush (11-14)": 0,
      "Afternoon (14-17)": 0,
      "Dinner Rush (17-21)": 0
    };

    timeframeFilteredTransactions.forEach(tx => {
      const hr = new Date(tx.timestamp).getHours();
      if (hr >= 7 && hr <= 10) hoursGroups["Breakfast (07-10)"] += 1;
      else if (hr >= 11 && hr <= 14) hoursGroups["Lunch Rush (11-14)"] += 1;
      else if (hr >= 14 && hr <= 17) hoursGroups["Afternoon (14-17)"] += 1;
      else if (hr >= 17 && hr <= 21) hoursGroups["Dinner Rush (17-21)"] += 1;
    });

    return Object.entries(hoursGroups).map(([segment, count]) => ({ segment, count }));
  }, [timeframeFilteredTransactions]);

  // Chart 4: Customer Segmentation Calculation
  const segmentsData = useMemo(() => {
    const data = {
      "Loyal Members": 0,
      "Keluarga Sakinah": 0,
      "Online Delivery": 0,
      "Corporate Events": 0
    };

    const customerPoolMap: { [name: string]: keyof typeof data } = {
      "Ahmad Sulaiman": "Loyal Members",
      "Siti Sarah Diningsih": "Keluarga Sakinah",
      "Fahmi Al-Farabi": "Loyal Members",
      "Zainab Binti Ali": "Keluarga Sakinah",
      "Ummi Kulsum": "Keluarga Sakinah",
      "Dewi Lestari": "Loyal Members",
      "Subhan Riyadi": "Keluarga Sakinah",
      "Siti Aminah": "Keluarga Sakinah",
      "Lukman Hakim": "Corporate Events", 
      "Hendra Wijaya": "Loyal Members",
      "Slamet Rahardjo": "Online Delivery",
      "Farhan Shidiq": "Loyal Members",
      "Aisyah Humaira": "Keluarga Sakinah",
      "Koperasi Syariah": "Corporate Events",
      "Bambang Pamungkas": "Online Delivery",
      "Fatimah Azzahra": "Loyal Members",
      "Zulfikar Ali": "Corporate Events",
      "Ibrahim Malik": "Corporate Events",
      "Maryam El-Yusuf": "Keluarga Sakinah"
    };

    timeframeFilteredTransactions.forEach(tx => {
      const segment = customerPoolMap[tx.customerName] || "Online Delivery";
      data[segment] += tx.totalPrice;
    });

    const totalInvoiced = Object.values(data).reduce((s, val) => s + val, 0);

    return Object.entries(data).map(([segment, totalRevenue]) => {
      const percent = totalInvoiced > 0 ? Math.round((totalRevenue / totalInvoiced) * 100) : 0;
      return { segment, value: totalRevenue, percentage: percent };
    });
  }, [timeframeFilteredTransactions]);

  // Table Searching and Pagination List
  const tableDataList = useMemo(() => {
    return timeframeFilteredTransactions.filter(tx => {
      // Text filtering
      const matchesSearch = 
        tx.id.toLowerCase().includes(searchInvoice.toLowerCase()) ||
        tx.customerName.toLowerCase().includes(searchInvoice.toLowerCase()) ||
        tx.paymentMethod.toLowerCase().includes(searchInvoice.toLowerCase());
      
      const matchesPayment = paymentFilter === "all" ? true : tx.paymentMethod === paymentFilter;

      return matchesSearch && matchesPayment;
    });
  }, [timeframeFilteredTransactions, searchInvoice, paymentFilter]);

  // Pagination bounds
  const itemsPerPage = 8;
  const totalPages = Math.ceil(tableDataList.length / itemsPerPage) || 1;
  const paginatedTransactions = useMemo(() => {
    const startIndex = (tablePage - 1) * itemsPerPage;
    return tableDataList.slice(startIndex, startIndex + itemsPerPage);
  }, [tableDataList, tablePage]);

  // Download Action response trigger mock helper
  const handleExportCSV = () => {
    alert("Laporan Penjualan Syariah Almaz Chicken berhasil diekspor ke file CSV!");
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Navigation tab trigger */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/80 pb-5" id="sales-header">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-almaz-green-dark tracking-tight">
            Penjualan & Kasir Syariah
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Ekosistem pencatatan transaksi kuliner otomatis berbasis standard akuntansi syariah Tazkia.
          </p>
        </div>

        {/* Tab selector */}
        <div className="flex bg-zinc-200/50 p-1 rounded-xl border border-zinc-200 text-xs self-start md:self-center">
          <button
            id="tab-toggle-pos"
            onClick={() => {
              setActiveTab("pos");
              setReceiptTx(null);
            }}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === "pos"
                ? "bg-almaz-green text-almaz-gold shadow-sm"
                : "text-zinc-600 hover:text-almaz-green-light"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>🛒 POS Kasir Berkah</span>
          </button>
          
          <button
            id="tab-toggle-analytics"
            onClick={() => {
              setActiveTab("analytics");
              setReceiptTx(null);
            }}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === "analytics"
                ? "bg-almaz-green text-almaz-gold shadow-sm"
                : "text-zinc-600 hover:text-almaz-green-light"
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>📊 Analisa & Laporan</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: POINT OF SALE CASHIER */}
      {/* ========================================================================= */}
      {activeTab === "pos" && (
        <div className="space-y-8 animate-fade-in" id="pos-root-container">
          
          {/* Upper POS Grid Container */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            
            {/* Left Side: Halal Menu Catalog (col-span-2) */}
            <div className="xl:col-span-2 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-almaz-green-dark">Katalog Menu Thayyib</h3>
                  <p className="text-xs text-zinc-500">Semua bahan baku bersertifikat MUI aktif dan diaudit oleh syeikh.</p>
                </div>
                
                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-1.5 p-1 bg-[#f5f5f3] rounded-lg border border-zinc-200 text-xs">
                  {(['all', 'food', 'beverage', 'package'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded transition-all capitalize cursor-pointer ${
                        categoryFilter === cat 
                          ? 'bg-almaz-green text-almaz-gold font-semibold shadow-xs' 
                          : 'text-zinc-600 hover:text-almaz-green-dark'
                      }`}
                    >
                      {cat === 'all' ? 'Semua' : cat === 'beverage' ? 'Minuman' : cat === 'package' ? 'Paket' : 'Makanan'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menu Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredCatalogItems.map((item) => (
                  <div 
                    key={item.id} 
                    id={`menu-item-${item.id}`}
                    onClick={() => addToCart(item)}
                    className="premium-glass p-4 rounded-xl border border-zinc-200/60 hover:bg-almaz-green/5 hover:border-almaz-green/30 transition-all duration-200 cursor-pointer flex flex-col justify-between group relative min-h-36"
                  >
                    {item.isPopular && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-almaz-gold/20 text-almaz-gold-dark text-[9px] font-bold rounded-full border border-almaz-gold/30">
                        Laris
                      </span>
                    )}
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-mono font-semibold">
                        {item.category === 'food' ? 'Makanan' : item.category === 'beverage' ? 'Minuman' : 'Paket Rahmat'}
                      </span>
                      <h4 className="font-display font-bold text-sm text-zinc-800 tracking-tight group-hover:text-almaz-green mt-1">
                        {item.name}
                      </h4>
                      <p className="text-[10px] text-zinc-400 font-mono mt-1">
                         LPPOM: {item.halalCertNo.slice(0, 10)}...
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-zinc-100/80 pt-3 mt-3">
                      <span className="font-mono font-bold text-xs text-almaz-green-dark">
                        Rp {item.price.toLocaleString('id-ID')}
                      </span>
                      <span className="h-7 w-7 rounded-lg bg-almaz-green text-almaz-gold group-hover:bg-almaz-gold group-hover:text-almaz-green-dark flex items-center justify-center font-bold text-xs transition-colors">
                        +
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side: Interactive Cashier Bill Cart */}
            <div className="space-y-6">
              <div className="premium-glass p-6 rounded-2xl border border-almaz-green/10 bg-white shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[480px]">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                    <div className="flex items-center gap-2">
                      <Receipt className="h-5 w-5 text-almaz-green" />
                      <h3 className="font-display font-semibold text-sm text-almaz-green-dark">Keranjang Syariah</h3>
                    </div>
                    <button 
                      onClick={clearCart}
                      className="text-[10px] text-red-500 hover:underline hover:text-red-700 cursor-pointer font-medium disabled:text-zinc-300 disabled:no-underline"
                      disabled={cart.length === 0}
                    >
                      Kosongkan
                    </button>
                  </div>

                  {/* Customer input fields */}
                  <div className="mt-4 space-y-3">
                    <div className="text-xs">
                      <label className="block text-zinc-500 font-medium mb-1">Nama Pembeli / Pembayar</label>
                      <input 
                        type="text" 
                        placeholder="Contoh: Ahmad Sulaiman" 
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-50 border border-zinc-250 rounded-lg text-xs focus:ring-1 focus:ring-almaz-green focus:bg-white outline-none font-sans"
                      />
                    </div>
                    <div className="text-xs">
                      <label className="block text-zinc-500 font-medium mb-1">Metode Pembayaran Mandiri</label>
                      <select 
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as Transaction["paymentMethod"])}
                        className="w-full px-3 py-2 bg-zinc-50 border border-zinc-250 rounded-lg text-xs focus:ring-1 focus:ring-almaz-green outline-none"
                      >
                        <option value="Qris Syariah">QRIS Syariah (BSI Berkah)</option>
                        <option value="Syariah Bank">Transfer Bank Syariah (BSI/Muamalat)</option>
                        <option value="Almaz Pay">Almaz Pay QR (Auto-Zakat Escrow)</option>
                        <option value="Murabahah Cash">Kredit Murabahah Tunai 1 Pekan</option>
                      </select>
                    </div>
                  </div>

                  {/* Items List inside Cart */}
                  <div className="mt-6 space-y-2 max-h-48 overflow-y-auto pr-1">
                    {cart.length === 0 ? (
                      <div className="text-center py-10">
                        <p className="text-zinc-400 text-xs italic">Keranjang masih kosong.</p>
                        <p className="text-[10px] text-zinc-450 mt-1.5">Pilih menu thayyib di sebelah kiri untuk menambah pesanan.</p>
                      </div>
                    ) : (
                      cart.map(({ item, quantity }) => (
                        <div key={item.id} className="flex items-center justify-between text-xs p-2 bg-[#fbfcfa] rounded-lg border border-zinc-150">
                          <div className="max-w-40 font-display">
                            <p className="font-bold text-zinc-800 line-clamp-1">{item.name}</p>
                            <p className="text-[9px] text-zinc-400 font-mono">Rp {item.price.toLocaleString('id-ID')}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="p-1 hover:bg-zinc-200 rounded text-zinc-600 transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono font-bold text-zinc-800 bg-white border border-zinc-200 px-1.5 py-0.5 rounded text-[11px] min-w-5 text-center">
                              {quantity}
                            </span>
                            <button 
                              onClick={() => addToCart(item)}
                              className="p-1 hover:bg-zinc-200 rounded text-zinc-600 transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <button 
                              onClick={() => removeAllFromCart(item.id)}
                              className="p-1 hover:bg-red-50 text-red-500 rounded ml-1 transition-colors"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Receipt Summary and Zakat Al-Maal Pool indicator */}
                <div className="mt-6 border-t border-zinc-100 pt-4 space-y-3 text-xs">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal (Konsumsi)</span>
                    <span className="font-mono text-zinc-800 font-semibold">Rp {subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between items-center bg-amber-500/5 p-2 rounded-lg border border-amber-500/15">
                    <div className="flex items-center gap-1.5">
                      <Coins className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      <span className="text-amber-800 font-bold text-[10px] uppercase font-mono">Auto Zakat Maal (2.5%)</span>
                    </div>
                    <span className="font-mono text-amber-700 font-bold">
                      Rp {autoZakatValue.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-zinc-100 pt-3">
                    <span className="font-display font-medium text-zinc-800">Total Pembayaran</span>
                    <span className="font-mono font-extrabold text-[#0F5132] text-sm md:text-base">
                      Rp {subtotal.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <button
                    disabled={cart.length === 0}
                    onClick={handleCheckout}
                    className="w-full pointer-events-auto py-3 bg-[#0F5132] hover:bg-[#072d1a] disabled:bg-zinc-300 disabled:text-zinc-500 disabled:cursor-not-allowed text-almaz-gold font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                  >
                    <span>Selesaikan Pembayaran Berkah</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Syariah Receipt Print Preview */}
          {receiptTx && (
            <div id="receipt-modal" className="premium-glass p-6 rounded-2xl max-w-md mx-auto border-4 border-dashed border-zinc-300 bg-white text-zinc-800 font-mono text-xs shadow-xl animate-fade-in my-8">
              <div className="text-center space-y-1">
                <h4 className="font-display font-black text-sm tracking-widest text-[#0F5132]">ALMAZ CHICKEN</h4>
                <p className="text-[9px]">EKOSISTEM KULINER HALAL & SYARIAH</p>
                <p className="text-[8px] text-zinc-400">Tazkia Kampus Sentul, Bogor, Indonesia</p>
              </div>

              <div className="my-4 border-t border-zinc-250 pt-3 space-y-1.5 text-[10px]">
                <div className="flex justify-between">
                  <span>Ref ID</span>
                  <span className="font-bold">{receiptTx.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Waktu</span>
                  <span>{new Date(receiptTx.timestamp).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pembeli</span>
                  <span>{receiptTx.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Saluran</span>
                  <span className="font-bold text-almaz-green">{receiptTx.paymentMethod}</span>
                </div>
              </div>

              <div className="border-t border-zinc-300 py-3 space-y-1 text-[10px]">
                {receiptTx.items.map(({ item, quantity }) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.name} x{quantity}</span>
                    <span>Rp {(item.price * quantity).toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-300 pt-3 space-y-1.5 text-[11px]">
                <div className="flex justify-between text-zinc-700">
                  <span>Alokasi Pokok</span>
                  <span>Rp {receiptTx.totalPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-[#0F5132] font-black bg-[#0F5132]/5 p-1.5 rounded border border-almaz-green/10">
                  <span>Alokasi Zakat 2.5%</span>
                  <span>Rp {receiptTx.zakatAllocation.toLocaleString('id-ID')}</span>
                </div>
                <div className="text-[9px] text-zinc-500 leading-relaxed italic text-center mt-4 bg-zinc-50 p-2 rounded">
                  "Zakat ini dikeluarkan otomatis demi menyucikan harta usaha Anda dan pengelola. Syukron Katsiran atas kepercayaannya."
                </div>
              </div>

              <button 
                onClick={() => setReceiptTx(null)}
                className="w-full py-2.5 mt-4 text-center text-[10px] uppercase font-bold tracking-wider text-white bg-zinc-800 hover:bg-zinc-900 rounded transition-all cursor-pointer"
              >
                Selesai Cetak / Tutup Struk
              </button>
            </div>
          )}

          {/* Billing history logs */}
          <div className="premium-glass p-6 rounded-2xl border border-zinc-200" id="billing-history-pos">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <div>
                <h3 className="font-display font-semibold text-sm text-almaz-green-dark">Catatan Nota & Transaksi Syariah</h3>
                <p className="text-xs text-zinc-400">Riwayat penyetoran kasir Almaz Chicken terintegrasi basis data syariah.</p>
              </div>
              <span className="text-xs font-mono font-medium text-zinc-500">
                {transactions.length} Transaksi Terbuku
              </span>
            </div>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-[9px] font-mono tracking-wider">
                    <th className="py-3 px-2">Transaksi ID</th>
                    <th className="py-3 px-2">Waktu</th>
                    <th className="py-3 px-2">Pelanggan</th>
                    <th className="py-3 px-2">Metode Pembayaran</th>
                    <th className="py-3 px-2 hover:text-[#0F5132]">Automated Zakat (2.5%)</th>
                    <th className="py-3 px-2 text-right">Nilai Transaksi</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-zinc-150 hover:bg-[#f6f6f3]/50 transition-colors">
                      <td className="py-3 px-2 font-mono font-bold text-zinc-800 text-[11px]">{tx.id}</td>
                      <td className="py-3 px-2 text-zinc-500 text-[11px]">
                        {new Date(tx.timestamp).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                      </td>
                      <td className="py-3 px-2 font-sans font-medium text-zinc-800">{tx.customerName}</td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-almaz-green/5 text-almaz-green-dark border border-almaz-green/10 font-medium font-mono">
                          {tx.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-amber-700 font-bold font-mono">
                        Rp {tx.zakatAllocation.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-2 text-right font-bold text-zinc-900 font-mono">
                        Rp {tx.totalPrice.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-6 text-zinc-400 italic text-[11px]">
                        Belum ada transaksi live untuk hari ini. Silakan selesaikan pesanan di atas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: ANALYTICS & REPORTS (DASBOR UTAMA LAPORAN) */}
      {/* ========================================================================= */}
      {activeTab === "analytics" && (
        <div className="space-y-6 animate-fade-in" id="analytics-root-container">
          
          {/* Dashboard Control Panel Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-zinc-100/50 border border-zinc-200/60 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-650">Filter Periode:</span>
              <div className="flex p-0.5 bg-zinc-200 rounded-lg text-[11px] border border-zinc-300">
                {(["harian", "mingguan", "bulanan"] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setTimeframe(opt);
                      setTablePage(1);
                    }}
                    className={`px-3 py-1.5 rounded-md font-bold transition-all capitalize cursor-pointer ${
                      timeframe === opt
                        ? "bg-white text-almaz-green-dark shadow-sm font-extrabold"
                        : "text-zinc-600 hover:text-zinc-800"
                    }`}
                  >
                    {opt === "harian" ? "Harian" : opt === "mingguan" ? "Mingguan" : "Bulanan"}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1 px-3 py-2 bg-white hover:bg-zinc-50 border border-zinc-250 rounded-lg text-xs font-semibold text-zinc-700 shadow-sm transition-all cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-zinc-500" />
                <span>Unduh Laporan</span>
              </button>
            </div>
          </div>

          {/* ==================== 4 KPI CARDS ==================== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="sales-kpi-grid">
            
            {/* Card 1: Daily/Period Sales */}
            <div className="premium-glass p-5 rounded-xl border border-zinc-200 bg-white relative overflow-hidden shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 font-mono">
                  {timeframe === "harian" ? "Pendapatan Hari Ini" : timeframe === "mingguan" ? "Omset Pekan Ini" : "Omset 30 Hari Terakhir"}
                </span>
                <span className="h-7 w-7 rounded-lg bg-almaz-green/5 flex items-center justify-center">
                  <DollarSign className="h-4 w-4 text-almaz-green" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-mono text-xl font-extrabold text-[#0F5132]">
                  Rp {kpis.totalRevenue.toLocaleString("id-ID")}
                </p>
                <p className="text-[10px] text-zinc-400 mt-1 flex items-center gap-1">
                  <span className="text-emerald-600 font-bold">▲ +12%</span> vs periode lalu
                </p>
              </div>
            </div>

            {/* Card 2: Cumulative Monthly Sales */}
            <div className="premium-glass p-5 rounded-xl border border-zinc-200 bg-white relative overflow-hidden shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 font-mono">
                  Total Bulanan (Juni 2026)
                </span>
                <span className="h-7 w-7 rounded-lg bg-amber-500/5 flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-amber-600" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-mono text-xl font-extrabold text-[#0F5132]">
                  Rp {kpis.monthlySales.toLocaleString("id-ID")}
                </p>
                <p className="text-[10px] text-zinc-400 mt-1">
                  Penyaluran Zakat Maal: <span className="font-bold text-amber-700 font-mono">Rp {(Math.round(kpis.monthlySales * 0.35 * 0.025)).toLocaleString("id-ID")}</span>
                </p>
              </div>
            </div>

            {/* Card 3: Average Order Value */}
            <div className="premium-glass p-5 rounded-xl border border-zinc-200 bg-white relative overflow-hidden shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 font-mono">
                  Rata-rata Pendapatan / Struk (AOV)
                </span>
                <span className="h-7 w-7 rounded-lg bg-zinc-100 flex items-center justify-center">
                  <Percent className="h-4 w-4 text-zinc-650" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-mono text-xl font-extrabold text-zinc-800">
                  Rp {kpis.averageOrderValue.toLocaleString("id-ID")}
                </p>
                <p className="text-[10px] text-zinc-400 mt-1">
                  Metode Terbanyak: <span className="font-semibold text-almaz-green">Almaz Pay / QRIS</span>
                </p>
              </div>
            </div>

            {/* Card 4: Total Transactions */}
            <div className="premium-glass p-5 rounded-xl border border-zinc-200 bg-white relative overflow-hidden shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 font-mono">
                  Total Transaksi Terbuku
                </span>
                <span className="h-7 w-7 rounded-lg bg-zinc-100 flex items-center justify-center">
                  <Receipt className="h-4 w-4 text-zinc-650" />
                </span>
              </div>
              <div className="mt-3">
                <p className="font-mono text-xl font-extrabold text-zinc-850">
                  {kpis.totalTransactions} Transaksi
                </p>
                <p className="text-[10px] text-zinc-400 mt-1 flex items-center gap-1">
                  Sertifikat Halal: <span className="text-almaz-green font-bold">100% Valid</span>
                </p>
              </div>
            </div>

          </div>

          {/* ==================== 4 CHARTS GRAPH GANG ==================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="sales-charts-grid">
            
            {/* Chart 1: Sales Trend (Interactive SVG Area Plot) */}
            <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-150">
                <div>
                  <h4 className="font-display font-semibold text-sm text-almaz-green-dark">Tren Penjualan (Revenue Line)</h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Grafik dinamika omset kotor Almaz Chicken berdasarkan interval.</p>
                </div>
                <span className="text-[9px] uppercase font-bold tracking-wider bg-almaz-green/5 text-almaz-green px-2 py-0.5 rounded font-mono">
                  {timeframe === "harian" ? "Skala Jam" : timeframe === "mingguan" ? "Skala Harian" : "Skala Pekan"}
                </span>
              </div>

              {/* Dynamic SVG Drawing context */}
              <div className="mt-6">
                {salesTrendData.length > 0 ? (
                  <div className="space-y-4">
                    <svg viewBox="0 0 500 180" className="w-full h-44 overflow-visible">
                      <defs>
                        {/* Area shading gradient */}
                        <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0F5132" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#0F5132" stopOpacity="0.00" />
                        </linearGradient>
                        <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#0F5132" />
                          <stop offset="70%" stopColor="#1c754d" />
                          <stop offset="100%" stopColor="#D4AF37" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid lines */}
                      <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f1f0" strokeDasharray="3 3" />
                      <line x1="40" y1="65" x2="480" y2="65" stroke="#f1f1f0" strokeDasharray="3 3" />
                      <line x1="40" y1="110" x2="480" y2="110" stroke="#f1f1f0" strokeDasharray="3 3" />
                      <line x1="40" y1="150" x2="480" y2="150" stroke="#e4e4e3" />

                      {/* Compute area & line points mathematically */}
                      {(() => {
                        const maxVal = Math.max(...salesTrendData.map(d => d.value)) || 100000;
                        const points = salesTrendData.map((d, index) => {
                          const x = 40 + (index * (440 / (salesTrendData.length - 1 || 1)));
                          const y = 150 - (d.value / maxVal * 120);
                          return { x, y, val: d.value, label: d.label };
                        });

                        // Make svg line path
                        const pathStr = points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
                        const areaPathStr = `${pathStr} L ${points[points.length - 1].x} 150 L ${points[0].x} 150 Z`;

                        return (
                          <>
                            {/* Area Gradient Background */}
                            <path d={areaPathStr} fill="url(#area-grad)" />

                            {/* Core Trend Line */}
                            <path d={pathStr} fill="none" stroke="url(#line-grad)" strokeWidth="3" strokeLinecap="round" />

                            {/* Interactive Data Nodes */}
                            {points.map((p, i) => (
                              <g key={i} className="group/node cursor-pointer">
                                <circle 
                                  cx={p.x} 
                                  cy={p.y} 
                                  r="5" 
                                  fill="#fff" 
                                  stroke="#0F5132" 
                                  strokeWidth="2.5" 
                                  className="transition-all duration-200 hover:r-7" 
                                />
                                
                                <circle 
                                  cx={p.x} 
                                  cy={p.y} 
                                  r="11" 
                                  fill="#0F5132" 
                                  fillOpacity="0.1" 
                                  className="opacity-0 group-hover/node:opacity-100 transition-opacity" 
                                />

                                {/* Mini absolute hover overlay in SVG coordinate */}
                                <g className="opacity-0 group-hover/node:opacity-100 transition-all duration-200">
                                  <rect 
                                    x={p.x - 45} 
                                    y={p.y - 32} 
                                    width="90" 
                                    height="20" 
                                    rx="4" 
                                    fill="#0a3320" 
                                  />
                                  <text 
                                    x={p.x} 
                                    y={p.y - 18} 
                                    textAnchor="middle" 
                                    className="font-mono text-[9px] font-bold text-white fill-white"
                                  >
                                    Rp {(Math.round(p.val / 1000))}k
                                  </text>
                                </g>
                              </g>
                            ))}

                            {/* X-Axis labels */}
                            {points.map((p, i) => (
                              <text 
                                key={`lbl-${i}`} 
                                x={p.x} 
                                y="166" 
                                textAnchor="middle" 
                                className="font-sans text-[9px] text-[#8e8e93] fill-[#8e8e93]"
                              >
                                {p.label}
                              </text>
                            ))}
                          </>
                        );
                      })()}
                    </svg>

                    <div className="flex items-center justify-between text-[10px] text-zinc-400 border-t border-zinc-100 pt-3">
                      <span>Metode kalkulasi: Agregat Kasir Real-time</span>
                      <span className="flex items-center gap-1 font-semibold text-[#0F5132]">
                        <CheckCircle2 className="h-3 w-3" /> Transaksi Sesuai Syariat Standard
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-zinc-400 text-xs text-center py-10 italic">Tidak ada tren penjualan.</p>
                )}
              </div>
            </div>

            {/* Chart 2: Best Selling Product (Horizontal contribution progress ranking) */}
            <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80 flex flex-col justify-between">
              <div className="pb-3 border-b border-zinc-150">
                <h4 className="font-display font-semibold text-sm text-almaz-green-dark">Produk Terlaris (Top Selling)</h4>
                <p className="text-[11px] text-zinc-400 mt-0.5 font-sans">Bahan baku bersertifikat MUI teraudit, disukai ummah.</p>
              </div>

              <div className="space-y-4 mt-6">
                {bestSellers.length > 0 ? (
                  bestSellers.map((item, index) => {
                    const maxQty = Math.max(...bestSellers.map(b => b.qty)) || 1;
                    const percent = Math.round((item.qty / maxQty) * 100);
                    
                    return (
                      <div key={item.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 max-w-72">
                            <span className="h-5 w-5 bg-zinc-100 rounded flex items-center justify-center font-bold text-[10px] text-[#0F5132]">
                              {index + 1}
                            </span>
                            <span className="font-semibold text-zinc-850 truncate">{item.name}</span>
                          </div>
                          <span className="font-mono text-zinc-500 text-[11px]">
                            <span className="font-bold text-zinc-800">{item.qty} porsi</span> ({percent}%)
                          </span>
                        </div>
                        
                        {/* Custom visual bar with Emerald & Gold theme gradient */}
                        <div className="w-full bg-zinc-100 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-almaz-green/90 to-almaz-gold-dark h-2 rounded-full transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>

                        {/* Details Contribution */}
                        <div className="flex justify-between items-center text-[9px] text-zinc-405">
                          <span className="font-mono text-zinc-400 capitalize">Kategori: {item.category}</span>
                          <span className="font-semibold text-almaz-green">Kontribusi: Rp {item.totalRev.toLocaleString("id-ID")}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-zinc-405 text-xs text-center py-6 italic">Tidak ada porsi terjual hari ini.</p>
                )}
              </div>
            </div>

            {/* Chart 3: Peak Hours (Interactive Vertical Bar Chart) */}
            <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-150">
                <div>
                  <h4 className="font-display font-semibold text-sm text-almaz-green-dark">Jam Padat Pengunjung (Peak Hours)</h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Analisis kepadatan pesanan untuk optimalisasi penyiapan kru dapur.</p>
                </div>
                <span className="h-6 w-6 rounded-full bg-amber-500/5 flex items-center justify-center">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-4 gap-4 items-end h-32 pt-4">
                  {peakHoursData.map(({ segment, count }) => {
                    const maxCount = Math.max(...peakHoursData.map(p => p.count)) || 1;
                    const heightPercent = Math.min(100, Math.max(15, Math.round((count / maxCount) * 100)));
                    const isPeak = segment.includes("Dinner Rush") || segment.includes("Lunch Rush");

                    return (
                      <div key={segment} className="flex flex-col items-center gap-2 group/bar cursor-pointer">
                        {/* Tooltip bar label */}
                        <span className="text-[9px] font-mono font-bold text-zinc-650 opacity-0 group-hover/bar:opacity-100 transition-all duration-200 bg-zinc-800 text-white px-1.5 py-0.5 rounded -translate-y-1">
                          {count} Tx
                        </span>

                        {/* Visual Bar */}
                        <div 
                          className={`w-full rounded-t-lg transition-all duration-300 ${
                            isPeak 
                              ? "bg-gradient-to-t from-almaz-emerald to-almaz-gold shadow-xs" 
                              : "bg-zinc-200 group-hover/bar:bg-zinc-300"
                          }`}
                          style={{ height: `${heightPercent}px` }}
                        ></div>
                      </div>
                    );
                  })}
                </div>

                {/* Legend Axis descriptions */}
                <div className="grid grid-cols-4 gap-2 text-center text-[9px] font-medium text-zinc-500 border-t border-zinc-100 pt-3">
                  <div>Breakfast</div>
                  <div className="font-bold text-almaz-green">Lunch Rush</div>
                  <div>Sore Santai</div>
                  <div className="font-bold text-[#b39127]">Dinner Rush</div>
                </div>
              </div>
            </div>

            {/* Chart 4: Customer Segmentation (Bento Layout Distribution and Arc metrics) */}
            <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200/80">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-150">
                <div>
                  <h4 className="font-display font-semibold text-sm text-almaz-green-dark">Segmentasi Konsumen Almaz</h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Komparasi kontribusi kategori pembeli dalam ekosistem beras syariah.</p>
                </div>
                <span className="h-6 w-6 rounded-full bg-zinc-100 flex items-center justify-center">
                  <Users className="h-3.5 w-3.5 text-zinc-650" />
                </span>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
                
                {/* SVG Concentric Gauge Layout representing segmentation share */}
                <div className="relative w-28 h-28 shrink-0">
                  <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f1f0" strokeWidth="4" />
                    
                    {/* Map segment weights in donut arcs */}
                    {(() => {
                      let currentOffset = 0;
                      return segmentsData.map((seg, idx) => {
                        const segmentOffset = currentOffset;
                        currentOffset += seg.percentage;
                        
                        // Stroke colors for distinction
                        const strokeColors = ["#0F5132", "#D4AF37", "#0a3320", "#1c754d"];
                        const targetColor = strokeColors[idx % strokeColors.length];

                        return (
                          <circle 
                            key={seg.segment}
                            cx="18" 
                            cy="18" 
                            r="15.915" 
                            fill="none" 
                            stroke={targetColor} 
                            strokeWidth="4" 
                            strokeDasharray={`${seg.percentage} ${100 - seg.percentage}`} 
                            strokeDashoffset={100 - segmentOffset} 
                            className="transition-all duration-300 hover:stroke-[5.5]"
                          />
                        );
                      });
                    })()}
                  </svg>
                  <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
                    <span className="font-mono text-[14px] font-black text-zinc-800">100%</span>
                    <span className="text-[8px] text-[#c0c0c0] font-mono tracking-wider font-semibold uppercase">Syar'i</span>
                  </div>
                </div>

                {/* Segment detail widgets */}
                <div className="flex-1 space-y-2 w-full text-xs">
                  {segmentsData.map((seg, idx) => {
                    const strokeColors = ["bg-[#0F5132]", "bg-[#D4AF37]", "bg-[#0a3320]", "bg-[#1c754d]"];
                    const indicatorBg = strokeColors[idx % strokeColors.length];
                    
                    return (
                      <div key={seg.segment} className="flex justify-between items-center py-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`h-2.5 w-2.5 rounded-full ${indicatorBg}`}></span>
                          <span className="font-semibold text-zinc-700">{seg.segment}</span>
                        </div>
                        <div className="text-right font-mono text-[11px]">
                          <span className="font-bold text-zinc-900">{seg.percentage}%</span>
                          <span className="text-[9px] text-[#93939c] block">Rp {Math.round(seg.value/1000).toLocaleString("id-ID")}k</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* TABEL INVOICE DETAIL & INTEGRATED SEARCH/FILTERS */}
          {/* ========================================================================= */}
          <div className="premium-glass p-6 rounded-2xl border border-zinc-200 mt-6" id="invoice-reports-panel">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-150">
              <div>
                <h3 className="font-display font-semibold text-sm text-almaz-green-dark">Nota Faktur & Audit Transaksi</h3>
                <p className="text-xs text-zinc-400">Seluruh struk tercatat legal, mengalokasikan zakat mal otomatis sesuai porsi margin.</p>
              </div>

              {/* In-Table Search Input and Payment Channel drop filter */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Cari pelanggan / invoice..."
                    value={searchInvoice}
                    onChange={(e) => {
                      setSearchInvoice(e.target.value);
                      setTablePage(1);
                    }}
                    className="pl-8 pr-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs w-48 sm:w-56 focus:ring-1 focus:ring-almaz-green outline-none"
                  />
                </div>

                <div className="text-xs">
                  <select
                    value={paymentFilter}
                    onChange={(e) => {
                      setPaymentFilter(e.target.value);
                      setTablePage(1);
                    }}
                    className="px-3 py-2 bg-white border border-zinc-250 rounded-lg focus:ring-1 focus:ring-almaz-green outline-none"
                  >
                    <option value="all">Semua Pembayaran</option>
                    <option value="Qris Syariah">QRIS Syariah</option>
                    <option value="Almaz Pay">Almaz Pay</option>
                    <option value="Syariah Bank">Syariah Bank</option>
                    <option value="Murabahah Cash">Murabahah Cash</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Invoices List Table */}
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-650 uppercase text-[9px] font-mono tracking-wider">
                    <th className="py-2.5 px-3">Nomor Invoice</th>
                    <th className="py-2.5 px-3">Tanggal & Jam</th>
                    <th className="py-2.5 px-3">Pelanggan</th>
                    <th className="py-2.5 px-3">Produk Menu Thayyib</th>
                    <th className="py-2.5 px-3">Jumlah Porsi</th>
                    <th className="py-2.5 px-3">Automated Zakat (2.5%)</th>
                    <th className="py-2.5 px-3">Total Bersih</th>
                    <th className="py-2.5 px-3">Metode</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {paginatedTransactions.map((tx) => {
                    const totalQty = tx.items.reduce((acc, current) => acc + current.quantity, 0);
                    const isNewTx = tx.id.startsWith("TX-20260618") || tx.id.startsWith("TX-" + nowRef.getFullYear());

                    // Map products listed inside invoice item names
                    const productsListStr = tx.items.map(it => `${it.item.name.replace("Almaz ", "").replace("Syariah ", "").replace(" Berkah", "")} (x${it.quantity})`).join(", ");

                    return (
                      <tr key={tx.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-zinc-900 text-[11px]">
                          {tx.id}
                        </td>
                        <td className="py-3 px-3 text-zinc-500 text-[10.5px]">
                          {new Date(tx.timestamp).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short"
                          })}, {new Date(tx.timestamp).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                        <td className="py-3 px-3 font-medium text-zinc-800">
                          {tx.customerName}
                        </td>
                        <td className="py-3 px-3 text-zinc-550 max-w-[180px] truncate" title={productsListStr}>
                          {productsListStr}
                        </td>
                        <td className="py-3 px-3 font-mono font-medium text-zinc-500 text-center">
                          {totalQty}
                        </td>
                        <td className="py-3 px-3 text-amber-700 font-bold font-mono">
                          Rp {tx.zakatAllocation.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3 px-3 font-bold text-zinc-850 font-mono">
                          Rp {tx.totalPrice.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[9.5px] bg-[#0F5132]/5 text-[#0F5132] font-semibold border border-almaz-green/10">
                            {tx.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            tx.status === "Completed" 
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                              : tx.status === "Pending"
                              ? "bg-amber-100 text-amber-800 border border-amber-200 animate-pulse"
                              : "bg-zinc-100 text-zinc-700"
                          }`}>
                            {tx.status === "Completed" ? "Lunas" : "Menunggu"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {paginatedTransactions.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-zinc-450 italic text-xs">
                        Tidak ada transaksi ditemukan yang cocok dengan filter pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls bar */}
            {tableDataList.length > itemsPerPage && (
              <div className="flex items-center justify-between border-t border-zinc-100 pt-3 mt-4 text-xs font-semibold text-zinc-600">
                <span>
                  Menampilkan <span className="font-bold">{(tablePage - 1) * itemsPerPage + 1}</span> - <span className="font-bold">{Math.min(tablePage * itemsPerPage, tableDataList.length)}</span> dari <span className="font-extrabold">{tableDataList.length}</span> invoice
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={tablePage === 1}
                    onClick={() => setTablePage(p => Math.max(1, p - 1))}
                    className="flex items-center justify-center p-2 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-750 hover:bg-zinc-200 hover:text-black cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="flex items-center justify-center px-3 py-1 font-mono font-bold bg-white border border-zinc-200 rounded-lg">
                    {tablePage} / {totalPages}
                  </span>
                  <button
                    disabled={tablePage === totalPages}
                    onClick={() => setTablePage(p => Math.min(totalPages, p + 1))}
                    className="flex items-center justify-center p-2 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-750 hover:bg-zinc-200 hover:text-black cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
