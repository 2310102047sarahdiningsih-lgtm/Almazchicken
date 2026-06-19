import React, { useState, useMemo } from "react";
import { ShariaFinancingContract, Transaction } from "../types";
import { 
  Calculator, 
  Coins, 
  FileText, 
  Plus, 
  TrendingUp, 
  ArrowRight,
  ShieldAlert,
  Info,
  Scale,
  Award,
  Users,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  DollarSign,
  Briefcase,
  History,
  Activity,
  Heart
} from "lucide-react";

interface FinanceProps {
  contracts: ShariaFinancingContract[];
  onAddContract: (newContract: ShariaFinancingContract) => void;
}

// Defined roles and permissions for RBAC
type Role = "akuntan" | "auditor" | "amil" | "direktur";

interface UserRole {
  id: Role;
  name: string;
  title: string;
  avatar: string;
  rights: string;
}

const ROLES: UserRole[] = [
  { id: "akuntan", name: "Sarah Aminah, A.Ak", title: "Akuntan Utama (Accountant)", avatar: "SA", rights: "Bisa posting jurnal manual, input transaksi, dan ekspor." },
  { id: "auditor", name: "Ustadz Lukman Hakim, M.E.I", title: "Auditor Syariah / DPS", avatar: "LH", rights: "Bisa memverifikasi audit trail & memberikan opini WTP Syariah." },
  { id: "amil", name: "Siti Aminah, S.Sos", title: "Manajer ZIS (Zakat Officer)", avatar: "SA", rights: "Bisa menarik dana escrow ZIS & melacak bantuan asnaf." },
  { id: "direktur", name: "Hendra Wijaya, MBA", title: "Direktur Utama (CEO)", avatar: "HW", rights: "Akses eksekutif laporan konsolidasian dan cetak persetujuan." }
];

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  amount: number;
  account: string;
  type: "Debit" | "Kredit";
  verified: boolean;
}

export default function ShariaFinanceView({ contracts, onAddContract }: FinanceProps) {
  // Navigation Tabs: "accounting" (PSAK Syariah Laporan) | "calculators" (Kalkulator Akad)
  const [activeViewTab, setActiveViewTab] = useState<"accounting" | "calculators">("accounting");
  
  // PSAK Active Report selection
  const [activeReport, setActiveReport] = useState<"neraca" | "labarugi" | "aruskas" | "ekuitas" | "zis" | "calk">("neraca");
  
  // RBAC Role State
  const [activeRole, setActiveRole] = useState<Role>("akuntan");
  
  // Live Accounting State (posted journal additions)
  const [journalLogs, setJournalLogs] = useState<AuditLog[]>([
    { id: "JRN-01", timestamp: "18 Juni 2026, 07:15", user: "Sarah Aminah", action: "Posting Pendapatan POS Retail", amount: 12500000, account: "Kas & Bank", type: "Debit", verified: true },
    { id: "JRN-02", timestamp: "18 Juni 2026, 08:30", user: "Sarah Aminah", action: "Pencadangan Zakat Bulanan", amount: 2500000, account: "Dana Zakat (PSAK 109)", type: "Kredit", verified: true },
    { id: "JRN-03", timestamp: "17 Juni 2026, 14:20", user: "Hendra Wijaya", action: "Penerimaan Akad Investasi Mudharabah", amount: 40000000, account: "Dana Syirkah Temporer", type: "Debit", verified: true },
    { id: "JRN-04", timestamp: "16 Juni 2026, 10:15", user: "Sarah Aminah", action: "Pembelian Persediaan Bahan Ayam Halal", amount: 4500000, account: "Persediaan Thayyib", type: "Debit", verified: false }
  ]);

  // Overall Financial State offsets managed by journal entries
  const [selectedStatementPeriod, setSelectedStatementPeriod] = useState("Juni 2026");
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [opsiWtp, setOpsiWtp] = useState(true); // Signed by Auditor

  // Murabahah/Mudharabah Calculator Inputs
  const [activeCalc, setActiveCalc] = useState<"mud" | "mur">("mud");
  const [mudCapital, setMudCapital] = useState(100000000);
  const [mudEstRevenue, setMudEstRevenue] = useState(15000000);
  const [mudRatioOwner, setMudRatioOwner] = useState(60);
  const [murCost, setMurCost] = useState(50000000);
  const [murMarkupPercent, setMurMarkupPercent] = useState(12);
  const [murDuration, setMurDuration] = useState(12);

  // New Contract creation fields (Calculator Secondary Tab)
  const [newInvestorName, setNewInvestorName] = useState("");
  const [newPrincipal, setNewPrincipal] = useState(10000000);
  const [newDuration, setNewDuration] = useState(12);
  const [newType, setNewType] = useState<"Mudharabah" | "Murabahah">("Mudharabah");

  // Manual Journal Entry Form inputs
  const [formAction, setFormAction] = useState("");
  const [formAmount, setFormAmount] = useState(1000000);
  const [formAccount, setFormAccount] = useState("Kas & Bank");
  const [formType, setFormType] = useState<"Debit" | "Kredit">("Debit");

  // ZIS charity allocation inputs (Amil exclusive)
  const [zisRecipient, setZisRecipient] = useState("");
  const [zisAmount, setZisAmount] = useState(500000);
  const [zisType, setZisType] = useState<"Zakat" | "Infak" | "Sedekah">("Zakat");

  // ==========================================
  // DYNAMIC FINANCIAL ENGINE (Derived from journal logs & contracts)
  // ==========================================
  const financials = useMemo(() => {
    // Baseline constants
    const BASE_KAS = 118420000;
    const BASE_PIUTANG = 18250000;
    const BASE_PERSEDIAAN = 24800000;
    const BASE_MODAL = 110000000;
    const BASE_DST = 40000000; // Dana Syirkah Temporer
    const BASE_HUTANG = 15400000;
    const BASE_DEPRECIATION = -12000000;
    const BASE_ASET_TETAP = 32250000;

    // Sum active contracts
    const activeMudharabahContracts = contracts
      .filter(c => c.rateType === "Mudharabah" && c.status === "Active")
      .reduce((sum, c) => sum + c.principalAmount, 0);

    const activeMurabahahContracts = contracts
      .filter(c => c.rateType === "Murabahah" && c.status === "Active")
      .reduce((sum, c) => sum + c.principalAmount, 0);

    // Sum manual entries contributions
    let journalKasOffset = 0;
    let journalPiutangOffset = 0;
    let journalPersediaanOffset = 0;
    let journalDstOffset = 0;
    let journalModalOffset = 0;

    journalLogs.forEach(log => {
      if (!log.verified && activeRole !== "akuntan" && activeRole !== "direktur") return; // accountant/ceo sees pending, auditor/amil raw
      const val = log.type === "Debit" ? log.amount : -log.amount;
      if (log.account === "Kas & Bank") journalKasOffset += val;
      else if (log.account === "Piutang Murabahah") journalPiutangOffset += val;
      else if (log.account === "Persediaan Thayyib") journalPersediaanOffset += val;
      else if (log.account === "Dana Syirkah Temporer") journalDstOffset += val;
      else if (log.account === "Modal") journalModalOffset += val;
    });

    // Dynamic calculations
    const kas = BASE_KAS + journalKasOffset + activeMudharabahContracts;
    const piutang = BASE_PIUTANG + journalPiutangOffset + activeMurabahahContracts;
    const persediaan = Math.max(8500000, BASE_PERSEDIAAN + journalPersediaanOffset);
    const modal = BASE_MODAL + journalModalOffset;
    const dst = BASE_DST + activeMudharabahContracts + Math.max(0, journalDstOffset);
    const hutang = BASE_HUTANG;

    // Total Assets calculation
    const asetTetapNet = BASE_ASET_TETAP + BASE_DEPRECIATION;
    const totalAssets = kas + piutang + persediaan + asetTetapNet;

    // Derived Net Income (Auto-balances)
    const labaBersih = Math.max(12000000, totalAssets - hutang - dst - modal);
    const zakatCorporate = Math.round(labaBersih * 0.025);

    // Track disbursed charity
    const disbursedZakat = journalLogs.filter(j => j.account === "ZIS Penyaluran" && j.action.includes("Zakat")).reduce((s, j) => s + j.amount, 0);
    const disbursedInfak = journalLogs.filter(j => j.account === "ZIS Penyaluran" && j.action.includes("Infak")).reduce((s, j) => s + j.amount, 0);

    return {
      kas,
      piutang,
      persediaan,
      modal,
      dst,
      hutang,
      asetTetapNet,
      totalAssets,
      labaBersih,
      zakatCorporate,
      disbursedZakat,
      disbursedInfak,
      totalPasiva: hutang + dst + modal + (labaBersih - zakatCorporate) + zakatEmergencyEscrow(journalLogs)
    };
  }, [contracts, journalLogs, activeRole]);

  function zakatEmergencyEscrow(logs: AuditLog[]) {
    return logs.filter(j => j.account === "Dana Zakat (PSAK 109)").reduce((s, j) => s + j.amount, 0);
  }

  // Handle addition of Custom Journal Entry
  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAction.trim() || formAmount <= 0) return;

    const newLog: AuditLog = {
      id: `JRN-${Math.floor(10 + Math.random() * 89)}`,
      timestamp: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long" }) + ", " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      user: ROLES.find(r => r.id === activeRole)?.name || "Sarah Aminah",
      action: formAction,
      amount: formAmount,
      account: formAccount,
      type: formType,
      verified: activeRole === "direktur" || activeRole === "auditor" // Auto-verified if signed by director/auditor
    };

    setJournalLogs([newLog, ...journalLogs]);
    setFormAction("");
    setFormAmount(1000000);
  };

  // Amil Zakat Special: Distribute Charities
  const handleDisburseCharity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zisRecipient.trim() || zisAmount <= 0) return;

    const newLog: AuditLog = {
      id: `ZIS-${Math.floor(100 + Math.random() * 899)}`,
      timestamp: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long" }) + ", " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      user: "Siti Aminah (Amil)",
      action: `Penyaluran ${zisType} Ke: ${zisRecipient}`,
      amount: zisAmount,
      account: "ZIS Penyaluran",
      type: "Kredit",
      verified: true
    };

    // To mirror double entry, we reduce Kas & Bank and record distribution
    const counterLog: AuditLog = {
      id: `JRN-CC-${Math.floor(10 + Math.random() * 99)}`,
      timestamp: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long" }) + ", " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      user: "Siti Aminah (Amil)",
      action: `Debet Kas untuk Bantuan Asnaf (${zisType} - ${zisRecipient})`,
      amount: zisAmount,
      account: "Kas & Bank",
      type: "Kredit",
      verified: true
    };

    setJournalLogs([newLog, counterLog, ...journalLogs]);
    setZisRecipient("");
    setZisAmount(500000);
  };

  // Auditor Special: Verify single pending log
  const handleVerifyLog = (id: string) => {
    setJournalLogs(prev => prev.map(log => log.id === id ? { ...log, verified: true } : log));
  };

  // Exporter helpers
  const triggerExcelExport = () => {
    // Generate simple spreadsheet CSV text mimicking multiple sheets separated by rows
    const csvContent = "data:text/csv;charset=utf-8," 
      + "=== SYSTEM LAPORAN KEUANGAN PSAK SYARIAH ALMAZ CHICKEN ===\n"
      + `Periode Pelaporan: ${selectedStatementPeriod}\n`
      + `Opini Audit Syariah: ${opsiWtp ? "Wajar Tanpa Pengecualian (WTP) Syariah" : "Dalam Pengawasan (Audited)"}\n\n`
      + "LAPORAN NERACA (BALANCE SHEET)\n"
      + "ASET;Value;PASIVA;Value\n"
      + `Kas & Bank;${financials.kas};Kewajiban Supplier;15400000\n`
      + `Piutang Murabahah;${financials.piutang};Dana Syirkah Temporer (DST);${financials.dst}\n`
      + `Persediaan Bahan Baku;${financials.persediaan};Modal Pemilik;${financials.modal}\n`
      + `Aset Tetap Netto;${financials.asetTetapNet};Laba Bersih Tahun Berjalan;${financials.labaBersih - financials.zakatCorporate}\n`
      + `TOTAL ASET;${financials.totalAssets};TOTAL LIABILITAS DST EKUITAS;${financials.totalPasiva}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_PSAK_Syariah_Almaz_${selectedStatementPeriod.replace(" ", "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Mudharabah Outputs Calc
  const mudRatioInvestor = 100 - mudRatioOwner;
  const mudEstInvestorShare = Math.round(mudEstRevenue * (mudRatioInvestor / 100));
  const mudEstOwnerShare = Math.round(mudEstRevenue * (mudRatioOwner / 100));

  // Murabahah Outputs Calc
  const murMarkupValue = Math.round(murCost * (murMarkupPercent / 100));
  const murTotalPrice = murCost + murMarkupValue;
  const murMonthlyPayment = Math.round(murTotalPrice / murDuration);

  const handleCreateContract = () => {
    if (!newInvestorName.trim()) return;
    const draftContract: ShariaFinancingContract = {
      id: `CON-${newType === "Mudharabah" ? "MUD" : "MUR"}-${Math.floor(10 + Math.random() * 89)}`,
      investorName: newInvestorName,
      principalAmount: newPrincipal,
      durationMonths: newDuration,
      rateType: newType,
      profitRatioOwner: newType === "Mudharabah" ? 60 : 0,
      profitRatioInvestor: newType === "Mudharabah" ? 40 : 0,
      commodityCost: newType === "Murabahah" ? newPrincipal : undefined,
      sellingPrice: newType === "Murabahah" ? Math.round(newPrincipal * 1.15) : undefined,
      status: "Active",
      createdAt: new Date().toISOString().slice(0, 10)
    };

    onAddContract(draftContract);
    setJournalLogs([
      {
        id: `JRN-CC-${Math.floor(10 + Math.random() * 99)}`,
        timestamp: "Hari Ini, Baru Saja",
        user: ROLES.find(r => r.id === activeRole)?.name || " Sarah ",
        action: `Penerbitan Kontrak ${newType} Baru: ${newInvestorName}`,
        amount: newPrincipal,
        account: newType === "Mudharabah" ? "Dana Syirkah Temporer" : "Piutang Murabahah",
        type: "Debit",
        verified: true
      },
      ...journalLogs
    ]);
    setNewInvestorName("");
  };

  return (
    <div className="space-y-6" id="sharia-finance-view-root">
      
      {/* Upper Module navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/80 pb-3">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-almaz-green-dark tracking-tight flex items-center gap-2">
            <Scale className="h-6 w-6 text-almaz-gold" />
            <span>Keuangan Syariah (PSAK Compliance)</span>
          </h2>
          <p className="text-xs text-zinc-505 mt-0.5">
            Sistem tata kelola keuangan sakhsiah bersertifikat Ikatan Akuntan Indonesia (IAI) & DPS Tazkia.
          </p>
        </div>

        {/* Tab selector */}
        <div className="flex bg-zinc-200/50 p-1 rounded-xl border border-zinc-200 text-xs self-start md:self-center">
          <button
            onClick={() => setActiveViewTab("accounting")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold transition-all cursor-pointer ${
              activeViewTab === "accounting"
                ? "bg-[#0F5132] text-white shadow-xs"
                : "text-zinc-650 hover:text-almaz-green"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>🧾 Laporan Keuangan PSAK</span>
          </button>
          
          <button
            onClick={() => setActiveViewTab("calculators")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold transition-all cursor-pointer ${
              activeViewTab === "calculators"
                ? "bg-[#0F5132] text-white shadow-xs"
                : "text-zinc-650 hover:text-almaz-green"
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>🧮 Simulator & Kontrak Akad</span>
          </button>
        </div>
      </div>

      {/* RBAC ROLE ACCESS SELECTOR BAR */}
      <div className="premium-glass p-5 rounded-2xl border border-zinc-200 bg-linear-to-b from-white to-zinc-50 shadow-xs">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-display font-bold text-xs text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Users className="h-4 w-4 text-almaz-green" />
              <span>Sistem Peran Finansial Otoritatif (RBAC)</span>
            </h4>
            <div className="flex flex-wrap gap-2 mt-2">
              {ROLES.map((role) => (
                <button
                  key={role.id}
                  onClick={() => setActiveRole(role.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeRole === role.id
                      ? "bg-[#0F5132] text-white shadow-xs scale-102"
                      : "bg-zinc-200/60 text-zinc-655 hover:bg-zinc-200"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full bg-almaz-gold/30 text-almaz-gold font-mono flex items-center justify-center text-[9px] font-black">{role.avatar}</span>
                  {role.name.split(",")[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-zinc-950/5 border border-zinc-200 rounded-xl text-xs flex items-start gap-2 max-w-sm">
            <Info className="h-4 w-4 text-almaz-green shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-zinc-600 leading-normal">
              <p className="font-bold text-[#0F5132] capitalize">Hak Peran: {activeRole}</p>
              <p className="text-[10px]">{ROLES.find(r => r.id === activeRole)?.rights}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================= */}
      {/* VIEW: PSAK COHERENT ACCOUNTING REPORTS SYSTEM */}
      {/* ======================================================= */}
      {activeViewTab === "accounting" && (
        <div className="space-y-6">
          
          {/* THE 6 CRITICAL CARDS REQUESTED */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4" id="sharia-kpi-deck">
            {/* Card 1: Kas dan Bank */}
            <div className="premium-glass p-4 rounded-xl bg-white border border-zinc-200 shadow-xs">
              <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 block">1. Kas dan Bank</span>
              <p className="font-mono text-xs font-black text-emerald-800 mt-1.5 leading-none">
                Rp {financials.kas.toLocaleString("id-ID")}
              </p>
              <span className="text-[8px] text-zinc-400 mt-1 block">BSI Berkah & Muamalat</span>
            </div>

            {/* Card 2: Piutang */}
            <div className="premium-glass p-4 rounded-xl bg-white border border-zinc-200 shadow-xs">
              <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 block">2. Piutang Murabahah</span>
              <p className="font-mono text-xs font-black text-zinc-800 mt-1.5 leading-none">
                Rp {financials.piutang.toLocaleString("id-ID")}
              </p>
              <span className="text-[8px] text-zinc-400 mt-1 block">Tagihan Cicilan Aktif</span>
            </div>

            {/* Card 3: Persediaan */}
            <div className="premium-glass p-4 rounded-xl bg-white border border-zinc-200 shadow-xs">
              <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 block">3. Persediaan Halal</span>
              <p className="font-mono text-xs font-black text-zinc-800 mt-1.5 leading-none">
                Rp {financials.persediaan.toLocaleString("id-ID")}
              </p>
              <span className="text-[8px] text-zinc-400 mt-1 block">Ayam, Jagung, Rempah</span>
            </div>

            {/* Card 4: Modal Saham */}
            <div className="premium-glass p-4 rounded-xl bg-white border border-zinc-200 shadow-xs bg-linear-to-b from-white to-stone-50">
              <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-block text-zinc-400">4. Modal & DST</span>
              <p className="font-mono text-xs font-black text-amber-800 mt-1.5 leading-none">
                Rp {(financials.modal + financials.dst).toLocaleString("id-ID")}
              </p>
              <span className="text-[8px] text-zinc-400 mt-1 block">Dana Syirkah Temporer</span>
            </div>

            {/* Card 5: Laba Bersih */}
            <div className="premium-glass p-4 rounded-xl bg-white border border-zinc-200 shadow-xs">
              <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 block">5. Laba Bersih</span>
              <p className="font-mono text-xs font-black text-[#0F5132] mt-1.5 leading-none">
                Rp {(financials.labaBersih).toLocaleString("id-ID")}
              </p>
              <span className="text-[8px] text-zinc-400 mt-1 block">Margin Operational</span>
            </div>

            {/* Card 6: Zakat 2,5% */}
            <div className="premium-glass p-4 rounded-xl bg-white border border-[#D4AF37]/30 bg-amber-500/5 shadow-xs relative overflow-hidden">
              <div className="absolute right-1 bottom-1 opacity-10">
                <Coins className="h-10 w-10 text-almaz-gold" />
              </div>
              <span className="text-[9px] uppercase font-bold tracking-wider text-almaz-gold-dark block">6. Zakat Perusahaan</span>
              <p className="font-mono text-xs font-extrabold text-amber-700 mt-1.5 leading-none">
                Rp {financials.zakatCorporate.toLocaleString("id-ID")}
              </p>
              <span className="text-[8px] text-zinc-500 mt-1 block">2.5% Laba (PSAK 101)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* LEFT COLUMN: 6 PSAK REPORT TABS & DETAILED SHEET */}
            <div className="xl:col-span-2 space-y-4">
              
              {/* Statement period selector and Export Controls */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#f8f8f7] p-3 border border-zinc-220 rounded-xl">
                <div className="flex items-center gap-1.5 text-xs text-zinc-700">
                  <span className="font-bold">Periode Laporan:</span>
                  <select 
                    value={selectedStatementPeriod} 
                    onChange={(e) => setSelectedStatementPeriod(e.target.value)}
                    className="bg-white border border-zinc-300 rounded-md px-2 py-1 text-xs font-medium"
                  >
                    <option value="Juni 2026">Juni 2026 (Aktif)</option>
                    <option value="Mei 2026">Mei 2026</option>
                    <option value="Kuartal II 2026">Kuartal II 2026</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowPdfModal(true)}
                    className="px-3 py-1.5 bg-white hover:bg-zinc-100 border border-zinc-300 rounded-lg text-xs font-semibold text-zinc-700 flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Printer className="h-3 w-3 text-red-600" />
                    <span>Cetak PDF</span>
                  </button>
                  <button
                    onClick={triggerExcelExport}
                    className="px-3 py-1.5 bg-white hover:bg-zinc-100 border border-zinc-300 rounded-lg text-xs font-semibold text-zinc-700 flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <FileSpreadsheet className="h-3 w-3 text-emerald-600" />
                    <span>Unduh Excel</span>
                  </button>
                </div>
              </div>

              {/* PSAK TABS LAYOUT */}
              <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200">
                <div className="flex flex-wrap gap-1 border-b border-zinc-200 pb-3" id="psak-tab-menu">
                  <button
                    onClick={() => setActiveReport("neraca")}
                    className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      activeReport === "neraca" ? "bg-almaz-green text-almaz-gold font-extrabold" : "text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    1. Neraca
                  </button>
                  <button
                    onClick={() => setActiveReport("labarugi")}
                    className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      activeReport === "labarugi" ? "bg-almaz-green text-almaz-gold font-extrabold" : "text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    2. Laba Rugi
                  </button>
                  <button
                    onClick={() => setActiveReport("aruskas")}
                    className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      activeReport === "aruskas" ? "bg-almaz-green text-almaz-gold font-extrabold" : "text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    3. Arus Kas
                  </button>
                  <button
                    onClick={() => setActiveReport("ekuitas")}
                    className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      activeReport === "ekuitas" ? "bg-almaz-green text-almaz-gold font-extrabold" : "text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    4. Atas Ekuitas
                  </button>
                  <button
                    onClick={() => setActiveReport("zis")}
                    className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      activeReport === "zis" ? "bg-almaz-green text-almaz-gold font-extrabold" : "text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    5. Sumber ZIS
                  </button>
                  <button
                    onClick={() => setActiveReport("calk")}
                    className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      activeReport === "calk" ? "bg-almaz-green text-almaz-gold font-extrabold" : "text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    6. CALK
                  </button>
                </div>

                {/* THE RENDERED REPORT CONTENT */}
                <div className="mt-4 pt-1" id="psak-report-content-box">
                  
                  {activeReport === "neraca" && (
                    <div className="space-y-4">
                      <div className="text-center pb-2">
                        <h4 className="font-serif font-black text-zinc-900 text-sm italic">Laporan Posisi Keuangan (Neraca)</h4>
                        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">PSAK Syariah 101 Standard • Konsolidasi Almaz</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-750">
                        {/* Aset Side */}
                        <div className="space-y-2">
                          <h5 className="font-bold border-b border-[#0F5132]/30 pb-1 text-[#0F5132] uppercase tracking-wider text-[10px]">&bull; ASET (DEBETS)</h5>
                          <div className="space-y-1">
                            <div className="flex justify-between">
                              <span className="pl-2">Kas dan Bank Wadiah</span>
                              <span className="font-mono">Rp {financials.kas.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="pl-2">Piutang Pembiayaan Murabahah</span>
                              <span className="font-mono">Rp {financials.piutang.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="pl-2">Persediaan Bahan Thayyib</span>
                              <span className="font-mono">Rp {financials.persediaan.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="bg-zinc-100 p-1 rounded font-bold flex justify-between pr-1">
                              <span>Total Aset Lancar</span>
                              <span className="font-mono">Rp {(financials.kas + financials.piutang + financials.persediaan).toLocaleString("id-ID")}</span>
                            </div>
                          </div>
                          
                          <div className="space-y-1 pt-1">
                            <div className="flex justify-between">
                              <span className="pl-2">Aset Tetap (Store Outlet)</span>
                              <span className="font-mono">Rp 32.250.000</span>
                            </div>
                            <div className="flex justify-between text-red-650">
                              <span className="pl-2">Akumulasi Penyusutan</span>
                              <span className="font-mono">-Rp 12.000.000</span>
                            </div>
                            <div className="bg-[#0F5132]/5 border-t border-b border-[#0F5132]/20 py-1.5 font-extrabold flex justify-between pr-1 text-[#0F5132] text-[11px]">
                              <span>TOTAL ASET</span>
                              <span className="font-mono">Rp {financials.totalAssets.toLocaleString("id-ID")}</span>
                            </div>
                          </div>
                        </div>

                        {/* Pasiva Side */}
                        <div className="space-y-2">
                          <h5 className="font-bold border-b border-[#0F5132]/30 pb-1 text-amber-800 uppercase tracking-wider text-[10px]">&bull; KEWAJIBAN, DST & EKUITAS (RESERVES)</h5>
                          <div className="space-y-1">
                            <div className="flex justify-between font-semibold text-zinc-700">
                              <span>1. Kewajiban Murabahah Supplier</span>
                              <span className="font-mono">Rp {financials.hutang.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between text-amber-700 bg-amber-500/5 p-1 rounded border border-amber-500/10">
                              <span className="font-bold text-[10px]">2. Dana Syirkah Temporer (DST)*</span>
                              <span className="font-mono font-bold">Rp {financials.dst.toLocaleString("id-ID")}</span>
                            </div>
                            
                            <div className="pt-2">
                              <span className="font-bold block border-b border-zinc-100 text-[10px] text-zinc-500 uppercase">3. Ekuitas Kemandirian</span>
                              <div className="flex justify-between mt-1">
                                <span className="pl-2">Modal Pemilik disetor</span>
                                <span className="font-mono">Rp {financials.modal.toLocaleString("id-ID")}</span>
                              </div>
                              <div className="flex justify-between text-[11px] font-medium">
                                <span className="pl-2">Laba Ditahan Musyarakah</span>
                                <span className="font-mono">Rp {(financials.labaBersih - financials.zakatCorporate).toLocaleString("id-ID")}</span>
                              </div>
                              <div className="flex justify-between text-[10px] text-zinc-500 italic pr-1">
                                <span className="pl-4">Termasuk Cadangan Emergensi</span>
                                <span className="font-mono">Rp {zakatEmergencyEscrow(journalLogs).toLocaleString("id-ID")}</span>
                              </div>
                            </div>

                            <div className="bg-[#0F5132]/5 border-t border-b border-[#0F5132]/20 py-1.5 font-extrabold flex justify-between pr-1 text-[#0F5132] text-[11px]">
                              <span>TOTAL PASIVA</span>
                              <span className="font-mono">Rp {financials.totalPasiva.toLocaleString("id-ID")}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-[9px] text-zinc-400 italic leading-relaxed pt-2 border-t border-zinc-100">
                        *Dana Syirkah Temporer (DST) adalah ciri khas mutlak neraca PSAK 101 Syariah, mencerminkan investasi berbasis bagi hasil (Mudharabah) yang bukan hutang maupun modal ekuitas murni.
                      </p>
                    </div>
                  )}

                  {activeReport === "labarugi" && (
                    <div className="space-y-4">
                      <div className="text-center pb-2">
                        <h4 className="font-serif font-black text-zinc-900 text-sm italic">Laporan Laba Rugi Berkah</h4>
                        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Laporan Hasil Usaha Thayyib Almaz Chicken</p>
                      </div>

                      <div className="space-y-2 text-xs text-zinc-700 max-w-lg mx-auto">
                        <div className="flex justify-between border-b pb-1 font-bold">
                          <span>Pendapatan Operasional Bersih</span>
                          <span className="font-mono text-emerald-800">Rp {(financials.labaBersih * 3).toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between pl-4 text-zinc-600">
                          <span>Harga Pokok Penjualan (HPP Daging Halal & Bumbu)</span>
                          <span className="font-mono">-Rp {(financials.labaBersih * 1.5).toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between border-b pb-1 pl-4 font-semibold">
                          <span>Margin Kotor (Gross Profit Margin)</span>
                          <span className="font-mono">Rp {(financials.labaBersih * 1.5).toLocaleString("id-ID")}</span>
                        </div>

                        <div className="pt-2">
                          <span className="font-semibold text-zinc-500 text-[10px] uppercase">Beban Operasional Komparatif:</span>
                          <div className="flex justify-between pl-4 text-zinc-650 mt-1">
                            <span>Sertifikasi Halal MUI & Audit DPS</span>
                            <span className="font-mono">-Rp 850.000</span>
                          </div>
                          <div className="flex justify-between pl-4 text-zinc-650">
                            <span>Gaji Karyawan & Sewa Outlet Tazkia</span>
                            <span className="font-mono">-Rp 4.500.000</span>
                          </div>
                          <div className="flex justify-between pl-4 text-zinc-650">
                            <span>Beban Non-Halal (Pembersihan Riba)*</span>
                            <span className="font-mono">-Rp 0 (Sempurna)</span>
                          </div>
                        </div>

                        <div className="flex justify-between border-t-2 pt-2 text-[#0F5132] font-black text-sm">
                          <span>Laba Bersih Sebelum Zakat (Nisab Terpenuhi)</span>
                          <span className="font-mono">Rp {financials.labaBersih.toLocaleString("id-ID")}</span>
                        </div>

                        <div className="flex justify-between text-amber-700 bg-amber-500/5 p-2 rounded border border-amber-500/10 italic text-[11px] font-semibold">
                          <span>Alokasi Zakat Maal Korporasi (2.5%)</span>
                          <span className="font-mono">-Rp {financials.zakatCorporate.toLocaleString("id-ID")}</span>
                        </div>

                        <div className="flex justify-between font-black text-[12px] text-[#0F5132] border-b-2 border-double py-2 border-[#0F5132]">
                          <span>LABA BERSIH SISA UNTUK BAGI HASIL</span>
                          <span className="font-mono">Rp {(financials.labaBersih - financials.zakatCorporate).toLocaleString("id-ID")}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeReport === "aruskas" && (
                    <div className="space-y-4">
                      <div className="text-center pb-2">
                        <h4 className="font-serif font-black text-zinc-900 text-sm italic">Laporan Arus Kas Syariah</h4>
                        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Aliran Dana Masuk & Keluar Thayyib Berdasarkan Aktivitas</p>
                      </div>

                      <div className="space-y-3 text-xs text-zinc-700 max-w-lg mx-auto">
                        <div className="space-y-1">
                          <span className="font-bold text-[#0F5132] block border-b text-[10px]">1. ARUS KAS AKTIVITAS OPERASIONAL</span>
                          <div className="flex justify-between pl-4">
                            <span>Kas Masuk Penjualan Outlet POS</span>
                            <span className="font-mono">Rp {(financials.labaBersih * 3).toLocaleString("id-ID")}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-red-650">
                            <span>Kas Keluar Pembelian Ayam & Raw Thayyib</span>
                            <span className="font-mono">-Rp {(financials.labaBersih * 1.5).toLocaleString("id-ID")}</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="font-bold text-amber-800 block border-b text-[10px]">2. ARUS KAS AKTIVITAS INVESTASI</span>
                          <div className="flex justify-between pl-4 text-red-650">
                            <span>Pembelian Mesin Deep Fryer Halal</span>
                            <span className="font-mono">-Rp 7.500.000</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="font-bold text-zinc-500 block border-b text-[10px]">3. ARUS KAS AKTIVITAS PENDANAAN SYARIAH</span>
                          <div className="flex justify-between pl-4">
                            <span>Menerima Penyertaan Modal Mudharabah</span>
                            <span className="font-mono font-semibold text-[#0F5132]">Rp {financials.dst.toLocaleString("id-ID")}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-red-650">
                            <span>Penyaluran Bantuan Asnaf Zakat Cepat</span>
                            <span className="font-mono">-Rp {(financials.disbursedZakat + financials.disbursedInfak).toLocaleString("id-ID")}</span>
                          </div>
                        </div>

                        <div className="border-t border-zinc-200 pt-2 space-y-1.5 bg-zinc-50 p-3 rounded">
                          <div className="flex justify-between font-bold text-zinc-805">
                            <span>Kenaikan Bersih Kas Berjalan</span>
                            <span className="font-mono font-black text-[#0F5132]">Rp {(financials.kas - 8000000).toLocaleString("id-ID")}</span>
                          </div>
                          <div className="flex justify-between text-zinc-500 text-[10px]">
                            <span>Saldo Awal Kas dan Bank (1 Juni 2026)</span>
                            <span className="font-mono">Rp 8.000.000</span>
                          </div>
                          <div className="flex justify-between text-[#0F5132] font-black border-t-2 border-[#0F5132] pt-2 text-sm">
                            <span>SALDO AKHIR KAS DAN BANK</span>
                            <span className="font-mono">Rp {financials.kas.toLocaleString("id-ID")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeReport === "ekuitas" && (
                    <div className="space-y-4">
                      <div className="text-center pb-2">
                        <h4 className="font-serif font-black text-zinc-900 text-sm italic">Laporan Perubahan Ekuitas</h4>
                        <p className="text-[10px] font-mono text-zinc-500">Struktur Modal Kepemilikan Sakinah Berkah</p>
                      </div>

                      <div className="space-y-2 text-xs text-zinc-700 max-w-lg mx-auto">
                        <div className="flex justify-between">
                          <span>Modal Saham Awal (1 Juni 2026)</span>
                          <span className="font-mono">Rp 110.000.000</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Laba Bersih Tahun Berjalan</span>
                          <span className="font-mono text-emerald-800">Rp {financials.labaBersih.toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between text-red-650">
                          <span>Distribusi Dividen Mitra Tanpa Riba</span>
                          <span className="font-mono">-Rp 3.500.000</span>
                        </div>
                        <div className="flex justify-between text-red-650 border-b pb-1.5">
                          <span>Penyisihan Zakat Penghasilan Maal</span>
                          <span className="font-mono">-Rp {financials.zakatCorporate.toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between font-bold text-[#0F5132] text-sm pt-2">
                          <span>Modal Akhir Pemilik (30 Juni 2026)</span>
                          <span className="font-mono">Rp {(financials.modal + financials.labaBersih - financials.zakatCorporate - 3500000).toLocaleString("id-ID")}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeReport === "zis" && (
                     <div className="space-y-4">
                       <div className="text-center pb-2">
                         <h4 className="font-serif font-black text-[14px] text-zinc-900 italic">Laporan Sumber dan Penggunaan Dana ZIS (PSAK 109)</h4>
                         <p className="text-[10px] font-mono text-zinc-500">Transparansi Penampungan & Penyaluran Zakat Infak Sedekah</p>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-zinc-700">
                          {/* Sources of ZIS */}
                          <div className="space-y-2 bg-amber-500/5 p-4 rounded-xl border border-amber-500/10">
                            <h5 className="font-extrabold text-[10px] uppercase text-amber-800 border-b border-amber-500/10 pb-1 flex items-center justify-between">
                              <span>A. SUMBER DANA ZIS</span>
                              <span className="font-mono text-[9px] bg-amber-500/20 px-2 py-0.5 rounded text-amber-900">DEBET</span>
                            </h5>
                            <div className="space-y-1">
                              <div className="flex justify-between">
                                <span>1. Zakat Maal Almaz Korporasi (2.5%)</span>
                                <span className="font-mono font-bold">Rp {financials.zakatCorporate.toLocaleString("id-ID")}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>2. Zakat Auto-Tax Pelanggan POS</span>
                                <span className="font-mono">Rp 818.550</span>
                              </div>
                              <div className="flex justify-between">
                                <span>3. Penerimaan Infak & Shadaqah Pelanggan</span>
                                <span className="font-mono">Rp 1.250.000</span>
                              </div>
                              <div className="border-t border-amber-500/20 pt-1.5 font-black text-amber-900 flex justify-between">
                                <span>Total Penerimaan ZIS</span>
                                <span className="font-mono">Rp {(financials.zakatCorporate + 818550 + 1250000).toLocaleString("id-ID")}</span>
                              </div>
                            </div>
                          </div>

                          {/* Distribution of ZIS */}
                          <div className="space-y-2 bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                            <h5 className="font-extrabold text-[10px] uppercase text-emerald-800 border-b border-emerald-500/10 pb-1 flex items-center justify-between">
                              <span>B. PENYALURAN ASNAF</span>
                              <span className="font-mono text-[9px] bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-900">KREDIT</span>
                            </h5>
                            <div className="space-y-1">
                              <div className="flex justify-between">
                                <span>1. Fakir & Miskin (Tazkia Peduli)</span>
                                <span className="font-mono">Rp {financials.disbursedZakat.toLocaleString("id-ID")}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>2. Sabilillah (Beasiswa Mahasiswa)</span>
                                <span className="font-mono">Rp {financials.disbursedInfak.toLocaleString("id-ID")}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>3. Amil Zakat Almaz</span>
                                <span className="font-mono">Rp 0 (Sukarela)</span>
                              </div>
                              <div className="border-t border-emerald-505/20 pt-1.5 font-black text-emerald-900 flex justify-between">
                                <span>Total Penyaluran ZIS</span>
                                <span className="font-mono">Rp {(financials.disbursedZakat + financials.disbursedInfak).toLocaleString("id-ID")}</span>
                              </div>
                            </div>
                          </div>
                       </div>

                       {/* Balance in Escrow */}
                       <div className="p-3 bg-zinc-900 text-almaz-gold rounded-xl font-mono text-[11px] font-bold text-center flex justify-between px-5">
                          <span>SALDO DANA ZIS SEDANG DIKUMPULKAN (ESCROW)</span>
                          <span className="text-white">Rp {(financials.zakatCorporate + 818550 + 1250000 - financials.disbursedZakat - financials.disbursedInfak).toLocaleString("id-ID")}</span>
                       </div>
                     </div>
                  )}

                  {activeReport === "calk" && (
                    <div className="space-y-3 text-xs leading-relaxed text-zinc-600">
                      <h4 className="font-serif font-black text-zinc-900 text-sm text-center">Catatan Atas Laporan Keuangan (CALK)</h4>
                      
                      <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg space-y-2">
                        <p><strong className="text-zinc-800">Catatan 1: Kerangka Dasar Penyusunan Laporan</strong></p>
                        <p className="text-[11px]">Laporan keuangan Entitas Almaz Chicken disusun sesuai Pernyataan Standar Akuntansi Keuangan (PSAK) Syariah No. 101 tentang Penyajian Laporan Keuangan Syariah, No. 109 tentang Akuntansi Zakat dan Infak/Sedekah, serta No. 102 Akuntansi Murabahah. Pengukuran menggunakan biaya historis tanpa unsur bunga sama sekali.</p>
                      </div>

                      <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg space-y-2">
                        <p><strong className="text-zinc-800">Catatan 2: Kebijakan Pembersihan Pendapatan Sosial (Purification Process)</strong></p>
                        <p className="text-[11px]">Jika terdapat denda keterlambatan pembeli (pada akad Murabahah), dana tersebut tidak diakui sebagai laba entitas, melainkan langsung dicatat ke dalam Laporan Sumber Dana Kebajikan (PSAK 101/Sosial) dan disalurkan sepenuhnya untuk fasilitas umum non-keagamaan.</p>
                      </div>

                      <div className="p-3 bg-[#0F5132]/5 border border-[#0F5132]/25 rounded-lg text-[#0F5132] font-semibold text-[10px] text-center">
                        Dewan Pengawas Syariah (DPS) Tazkia Institute menyatakan bahwa laporan ini murni bebas dari unsur Riba, Gharar, & Maysir.
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: ACTION PANELS (JOURNAL ENTRY OR AUDIT TIMELINE) */}
            <div className="space-y-6">
              
              {/* SPECIAL SECTION: POST MANUAL JOURNAL ENTRY (Accountant/CEO unique) */}
              {(activeRole === "akuntan" || activeRole === "direktur") ? (
                <div className="premium-glass p-5 rounded-2xl border border-almaz-green/10 bg-white">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-zinc-150">
                    <Plus className="h-4 w-4 text-emerald-800" />
                    <h4 className="font-display font-bold text-xs text-almaz-green-dark uppercase tracking-wider">Asisten Entri Jurnal Manual</h4>
                  </div>
                  
                  <form onSubmit={handleAddJournal} className="space-y-3 mt-3 text-xs">
                    <div>
                      <label className="block text-zinc-500 mb-0.5 font-medium">Uraian / Deskripsi Aktivitas</label>
                      <input 
                        type="text" 
                        required
                        value={formAction}
                        onChange={(e) => setFormAction(e.target.value)}
                        placeholder="Contoh: Rekonsiliasi Kas Toko / Penyerahan Wakaf"
                        className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-almaz-green"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-zinc-500 mb-0.5 font-medium">Akun Sasaran</label>
                        <select 
                          value={formAccount}
                          onChange={(e) => setFormAccount(e.target.value)}
                          className="w-full px-2 py-1.5 bg-zinc-50 border border-zinc-220 rounded-lg"
                        >
                          <option value="Kas & Bank">Kas dan Bank</option>
                          <option value="Piutang Murabahah">Piutang Murabahah</option>
                          <option value="Persediaan Thayyib">Persediaan Thayyib</option>
                          <option value="Dana Syirkah Temporer">Dana Syirkah Temporer</option>
                          <option value="Modal">Modal Disetor</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-zinc-500 mb-0.5 font-medium">Nomis (Rupiah)</label>
                        <input 
                          type="number" 
                          value={formAmount}
                          required
                          onChange={(e) => setFormAmount(Math.max(1000, parseInt(e.target.value) || 0))}
                          className="w-full px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono font-bold"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 py-1">
                      <label className="flex items-center gap-1.5 cursor-pointer font-bold text-zinc-700">
                        <input 
                          type="radio" 
                          name="jtype" 
                          checked={formType === "Debit"}
                          onChange={() => setFormType("Debit")}
                          className="accent-almaz-green"
                        />
                        <span>Debet (+)</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer font-bold text-zinc-700">
                        <input 
                          type="radio" 
                          name="jtype" 
                          checked={formType === "Kredit"}
                          onChange={() => setFormType("Kredit")}
                          className="accent-almaz-green"
                        />
                        <span>Kredit (-)</span>
                      </label>
                    </div>

                    <button 
                      type="submit"
                      className="w-full pointer-events-auto py-2 bg-gradient-to-r from-emerald-800 to-emerald-950 text-white font-bold rounded-lg cursor-pointer hover:opacity-90 flex items-center justify-center gap-1 text-[11px]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-almaz-gold" />
                      <span>Posting Ledger Baru</span>
                    </button>
                  </form>
                </div>
              ) : activeRole === "amil" ? (
                /* AMIL ZAKAT FORM */
                <div className="premium-glass p-5 rounded-2xl border border-amber-500/10 bg-white">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-amber-500/10">
                    <Heart className="h-4 w-4 text-amber-700 shrink-0" />
                    <h4 className="font-display font-bold text-xs text-amber-900 uppercase tracking-wider">Disbursement Dana Zakat & Infak</h4>
                  </div>
                  
                  <form onSubmit={handleDisburseCharity} className="space-y-3 mt-3 text-xs">
                    <div>
                      <label className="block text-zinc-500 mb-0.5">Nama Mustahik / Penerima Asnaf</label>
                      <input 
                        type="text" 
                        required
                        value={zisRecipient}
                        onChange={(e) => setZisRecipient(e.target.value)}
                        placeholder="Contoh: Beasiswa Santri Yatim Tazkia"
                        className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-almaz-green"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-zinc-500 mb-0.5">Sumber Dana</label>
                        <select 
                          value={zisType}
                          onChange={(e) => setZisType(e.target.value as any)}
                          className="w-full px-2 py-1.5 bg-white border border-zinc-200 rounded"
                        >
                          <option value="Zakat">Zakat Maal</option>
                          <option value="Infak">Infak Thayyib</option>
                          <option value="Sedekah">Sedekah POS</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-zinc-500 mb-0.5">Nominal (Rupiah)</label>
                        <input 
                          type="number" 
                          value={zisAmount}
                          onChange={(e) => setZisAmount(Math.max(1000, parseInt(e.target.value) || 0))}
                          className="w-full px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full pointer-events-auto py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg cursor-pointer text-[10px]"
                    >
                      Salurkan Dana Ke Mustahik
                    </button>
                  </form>
                </div>
              ) : (
                /* AUDITOR BANNER */
                <div className="p-4 bg-[#0F5132]/5 border border-[#0F5132]/20 rounded-2xl space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Award className="h-5 w-5 text-almaz-gold" />
                    <span className="font-display font-bold text-xs text-almaz-green-dark">Otoritas DPS Auditor Terpasang</span>
                  </div>
                  <p className="text-[11px] text-zinc-600 leading-normal">
                    Ustadz Lukman Hakim memiliki wewenang untuk meninjau audit trail, menandatangani draf sertifikasi, serta menerbitkan status opini Audit Wajib Syariah.
                  </p>
                  <button
                    onClick={() => setOpsiWtp(!opsiWtp)}
                    className="w-full py-1.5 text-[10px] bg-[#0F5132] text-almaz-gold font-bold rounded-lg cursor-pointer text-center"
                  >
                    {opsiWtp ? "✅ Opini Kelayakan: Wajar Tanpa Pengecualian" : "⚠️ Beri Opini Syariah"}
                  </button>
                </div>
              )}

              {/* AUDIT TRAIL LOG TIMELINE */}
              <div className="premium-glass p-5 rounded-2xl border border-zinc-200 bg-white shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-150">
                  <div className="flex items-center gap-1.5">
                    <History className="h-4 w-4 text-zinc-600" />
                    <h4 className="font-display font-bold text-xs text-zinc-805 uppercase tracking-wider">Audit Trail Laporan Keuangan</h4>
                  </div>
                  <span className="text-[9px] font-mono text-zinc-400">Keamanan Enkripsi Syariah</span>
                </div>

                <div className="mt-3 space-y-3 max-h-72 overflow-y-auto pr-1">
                  {journalLogs.map((log) => (
                    <div key={log.id} className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl relative overflow-hidden text-[10px] space-y-1">
                      <div className="flex justify-between items-center text-[9px] text-zinc-400 font-mono">
                        <span>ID: {log.id} • {log.timestamp}</span>
                        {log.verified ? (
                          <span className="text-emerald-700 bg-emerald-500/10 border border-emerald-500/25 px-1 rounded font-bold uppercase text-[8px] flex items-center gap-0.5">
                            <CheckCircle2 className="h-2 w-2" />
                            <span>Lolos DPS</span>
                          </span>
                        ) : (
                          <span className="text-amber-700 bg-amber-500/10 border border-amber-500/25 px-1 rounded font-bold uppercase text-[8px] flex items-center gap-0.5">
                            <AlertCircle className="h-2 w-2" />
                            <span>Pending Review</span>
                          </span>
                        )}
                      </div>

                      <div className="flex justify-between text-zinc-800 font-bold font-sans">
                        <span>{log.action}</span>
                        <span className={log.type === "Debit" ? "text-emerald-700 font-mono" : "text-amber-800 font-mono"}>
                          {log.type === "Debit" ? "+" : "-"}Rp {log.amount.toLocaleString("id-ID")}
                        </span>
                      </div>

                      <div className="flex justify-between text-[9px] text-zinc-500 italic pt-1 border-t border-zinc-150">
                        <span>Akun: {log.account}</span>
                        <span>Operator: {log.user}</span>
                      </div>

                      {/* Verification button available ONLY for Auditor Roles */}
                      {!log.verified && activeRole === "auditor" && (
                        <button
                          onClick={() => handleVerifyLog(log.id)}
                          className="w-full mt-2 py-1 text-[9px] bg-amber-500 hover:bg-amber-600 font-black text-white rounded transition-colors cursor-pointer"
                        >
                          Klik Verifikasi & Sertifikasi Syariah
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* ======================================================= */}
      {/* VIEW: MUDHARABAH & MURABAHAH CONTRACT SIMULATORS */}
      {/* ======================================================= */}
      {activeViewTab === "calculators" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Simulator Column */}
            <div className="lg:col-span-2 premium-glass p-6 rounded-2xl flex flex-col justify-between bg-white border border-zinc-200">
              <div>
                <div className="flex items-center justify-between border-b border-zinc-205 pb-3">
                  <div className="flex items-center gap-1.5">
                    <Calculator className="h-5 w-5 text-almaz-green" />
                    <h3 className="font-display font-semibold text-sm text-almaz-green-dark">Akad Simulator (Fiqih Standard)</h3>
                  </div>

                  <div className="flex p-0.5 bg-zinc-150 rounded-lg text-xs border border-zinc-200">
                    <button
                      onClick={() => setActiveCalc("mud")}
                      className={`px-3 py-1 rounded transition-all cursor-pointer ${
                        activeCalc === "mud" ? "bg-almaz-green text-almaz-gold font-bold" : "text-zinc-500"
                      }`}
                    >
                      Mudharabah
                    </button>
                    <button
                      onClick={() => setActiveCalc("mur")}
                      className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                        activeCalc === "mur" ? "bg-almaz-green text-almaz-gold font-bold" : "text-zinc-500"
                      }`}
                    >
                      Murabahah
                    </button>
                  </div>
                </div>

                {activeCalc === "mud" ? (
                  <div className="mt-4 space-y-4 text-xs text-zinc-600">
                    <p className="italic text-[10px] text-zinc-450 leading-relaxed">
                      *Kerja sama di mana Shahibul Maal memberikan 100% permodalan, sedangkan Mudharib (Almaz) berkerja mengelola dengan nisbah keuntungan disepakati bersama.*
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label>Penyertaan Modal Pokok (Shahibul Maal)</label>
                        <input 
                          type="number" 
                          value={mudCapital}
                          onChange={(e) => setMudCapital(Math.max(1000000, parseInt(e.target.value) || 0))}
                          className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label>Estimasi Keuntungan Hasil Usaha Bulanan</label>
                        <input 
                          type="number" 
                          value={mudEstRevenue}
                          onChange={(e) => setMudEstRevenue(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="flex justify-between">
                          <span>Nisbah Untung Pengelola (Almaz Chicken):</span>
                          <strong className="text-almaz-green font-mono">{mudRatioOwner}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="10" 
                          max="90" 
                          value={mudRatioOwner}
                          onChange={(e) => setMudRatioOwner(parseInt(e.target.value))}
                          className="w-full accent-almaz-green"
                        />
                      </div>
                      <div className="space-y-1">
                        <label>Nisbah Untung Investor (Shahibul Maal)</label>
                        <div className="px-3 py-2 bg-zinc-100 rounded-lg font-mono font-bold text-zinc-700">
                          {mudRatioInvestor}%
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-[#0F5132]/5 rounded-xl border border-almaz-green/10 mt-2 grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] text-zinc-400 uppercase">Jatah Pengelola (Almaz):</span>
                        <p className="font-mono text-xs font-bold text-almaz-green-dark">Rp {mudEstOwnerShare.toLocaleString("id-ID")} / bln</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 uppercase">Jatah Investor:</span>
                        <p className="font-mono text-xs font-bold text-amber-700">Rp {mudEstInvestorShare.toLocaleString("id-ID")} / bln</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-4 text-xs text-zinc-650">
                    <p className="italic text-[10px] text-zinc-450 leading-relaxed">
                      *Murabahah merupakan akad jual beli komoditas dengan rincian harga perolehan asli ditambah profit markup yang diperjelas secara transparan.*
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label>Harga Perolehan Aset</label>
                        <input 
                          type="number" 
                          value={murCost}
                          onChange={(e) => setMurCost(Math.max(1000000, parseInt(e.target.value) || 0))}
                          className="w-full px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label>Margin Jual (%)</label>
                        <input 
                          type="number" 
                          value={murMarkupPercent}
                          onChange={(e) => setMurMarkupPercent(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label>Tenor Cicilan (Bulan)</label>
                        <input 
                          type="number" 
                          value={murDuration}
                          onChange={(e) => setMurDuration(Math.max(1, parseInt(e.target.value) || 12))}
                          className="w-full px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg font-mono"
                        />
                      </div>
                    </div>

                    <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/15 grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[9px] text-zinc-500 font-medium">Margin Jual Aset</span>
                        <p className="text-xs font-bold text-amber-700 font-mono">Rp {murMarkupValue.toLocaleString("id-ID")}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 font-medium">Harga Jual Akhir</span>
                        <p className="text-xs font-bold text-almaz-green font-mono">Rp {murTotalPrice.toLocaleString("id-ID")}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-zinc-500 font-medium">Angsuran Anggota</span>
                        <p className="text-xs font-bold text-zinc-800 font-mono">Rp {murMonthlyPayment.toLocaleString("id-ID")} / bln</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Akad draft */}
              <div className="mt-4 pt-4 border-t border-zinc-150">
                <span className="text-[10px] font-bold text-zinc-700 block uppercase tracking-wider mb-2">Draf Perjanjian Fiqih Digital Syah</span>
                <div className="p-3 bg-zinc-950 text-emerald-400 rounded-xl font-mono text-[9px] leading-relaxed border border-almaz-gold/15">
                  <p className="text-almaz-gold font-bold text-center border-b border-zinc-800 pb-1 mb-1">AKAD PERJANJIAN DIGITAL - AD-MUI-2026</p>
                  <p>Telah sah disepakati oleh kovenan investor dan amilat pengurus Koperasi Almaz Chicken rincian:</p>
                  {activeCalc === "mud" ? (
                    <>
                      <p>&bull; Skema: Mudharabah Muthlaqah</p>
                      <p>&bull; Nilai Pokok Syirkah: Rp {mudCapital.toLocaleString()}</p>
                      <p>&bull; Profit Nisbah: {mudRatioOwner}% Almaz : {mudRatioInvestor}% Shahibul Maal</p>
                    </>
                  ) : (
                    <>
                      <p>&bull; Skema: Murabahah Cost-Plus Jual Beli</p>
                      <p>&bull; Harga Pokok Asal: Rp {murCost.toLocaleString()}</p>
                      <p>&bull; Keuntungan Jual: Rp {murMarkupValue.toLocaleString()} ({murMarkupPercent}%)</p>
                      <p>&bull; Cicilan Terpenuhi: Rp {murMonthlyPayment.toLocaleString()} x {murDuration} Bulan</p>
                    </>
                  )}
                  <p className="text-center text-zinc-500 mt-2">Sertifikasi Dewan Pengawas Fiqih Tazkia</p>
                </div>
              </div>
            </div>

            {/* Launching Kontrak Form Column */}
            <div className="premium-glass p-5 rounded-2xl bg-white border border-zinc-200">
              <div className="flex items-center gap-1.5 pb-2 border-b border-zinc-150">
                <Coins className="h-4.5 w-4.5 text-almaz-gold" />
                <h4 className="font-display font-bold text-xs text-almaz-green-dark uppercase">Terbitkan Kontrak Syirkah Baru</h4>
              </div>

              <div className="space-y-3 mt-3 text-xs">
                <div>
                  <label className="block text-zinc-500 font-medium mb-1">Nama Investor Partner / Anggota</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Koperasi Syariah Sentul" 
                    value={newInvestorName}
                    onChange={(e) => setNewInvestorName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-205 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green"
                  />
                </div>

                <div>
                  <label className="block text-zinc-500 font-medium mb-1">Penyertaan Modal Rupiah</label>
                  <input 
                    type="number" 
                    value={newPrincipal}
                    onChange={(e) => setNewPrincipal(Math.max(1000000, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-205 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-zinc-500 font-medium mb-1">Pilihan Akad</label>
                    <select 
                      value={newType} 
                      onChange={(e) => setNewType(e.target.value as any)}
                      className="w-full px-2 py-1.5 bg-white border border-zinc-200 rounded text-xs"
                    >
                      <option value="Mudharabah">Mudharabah</option>
                      <option value="Murabahah">Murabahah</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-500 font-medium mb-1">Jangka (Bulan)</label>
                    <input 
                      type="number" 
                      value={newDuration}
                      onChange={(e) => setNewDuration(Math.max(1, parseInt(e.target.value) || 12))}
                      className="w-full px-2 py-1.5 bg-zinc-50 border border-zinc-200 rounded outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={handleCreateContract}
                  disabled={!newInvestorName}
                  className="w-full pointer-events-auto py-2 bg-almaz-green hover:bg-almaz-green-light disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-bold rounded-lg cursor-pointer text-xs mt-2"
                >
                  🚀 Terbitkan Akad & Masukkan POS
                </button>
              </div>
            </div>

          </div>

          {/* Contracts Portfolio List */}
          <div className="premium-glass p-6 rounded-2xl bg-white border border-zinc-200">
            <h4 className="font-display font-semibold text-xs uppercase text-zinc-400 tracking-widest pb-3 border-b border-zinc-150 mb-3">
              Portofolio Pembiayaan Syariah Aktif ({contracts.length})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {contracts.map((con) => (
                <div key={con.id} className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1 relative overflow-hidden text-xs">
                  <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                    <span>ID: {con.id}</span>
                    <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 rounded font-bold uppercase">{con.status}</span>
                  </div>
                  <h5 className="font-display font-bold text-sm text-emerald-950">{con.investorName}</h5>
                  
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200 font-sans text-zinc-600 text-[11px]">
                    <div>
                      <span>Akad: <strong className="text-zinc-800">{con.rateType}</strong></span>
                    </div>
                    <div>
                      <span>Nilai Pokok: <strong className="text-zinc-800 font-mono">Rp {con.principalAmount.toLocaleString()}</strong></span>
                    </div>
                    {con.rateType === "Mudharabah" ? (
                      <div className="col-span-2 text-[10px]">
                        <span>Nisbah: <strong>{con.profitRatioOwner}% / {con.profitRatioInvestor}%</strong></span>
                      </div>
                    ) : (
                      <div className="col-span-2 text-[10px]">
                        <span>Harga Margin Jual: <strong className="text-emerald-800 font-mono">Rp {con.sellingPrice?.toLocaleString()}</strong></span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* EXPORT PDF MODAL PRINT PREVIEW DISPLAY */}
      {/* ======================================================= */}
      {showPdfModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in" id="pdf-export-modal-panel">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 space-y-6 relative border-5 border-double border-zinc-350 shadow-2xl">
            
            {/* Header of Certificate Print preview */}
            <div className="text-center border-b-2 border-zinc-300 pb-4 space-y-1.5">
              <h2 className="font-display font-extrabold text-lg text-zinc-900 tracking-widest select-none">KOPERASI SYARIAH ALMAZ CHICKEN INDONESIA</h2>
              <p className="text-[10px] uppercase tracking-wider font-mono text-zinc-500">Advisory Board • Tazkia Sentul Culinary Campus Bogor • Telp 021-87291122</p>
              <div className="bg-amber-500/10 border border-amber-500/25 py-1 px-3 mt-2 rounded inline-block text-[10px] text-amber-900 font-bold">
                 Sertifikasi Halal MUI Aktif & Transaksi Terverifikasi Dewan Pengawas Fiqih
              </div>
            </div>

            {/* Document details */}
            <div className="space-y-4 font-sans text-xs text-zinc-800">
              <div className="flex justify-between border-b pb-2 text-[11px] font-mono text-zinc-500">
                <span>Dokumen: Laporan PSAK {activeReport.toUpperCase()} Syariah</span>
                <span>Periode: {selectedStatementPeriod}</span>
              </div>

              {/* Duplicate the selected report's detailed layout but inside print frame */}
              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                <p className="font-serif font-black text-center text-sm border-b pb-2 mb-4 italic text-zinc-905">
                   {activeReport === "neraca" && "Laporan Posisi Keuangan (Neraca)"}
                   {activeReport === "labarugi" && "Laporan Laba Rugi Berkah"}
                   {activeReport === "aruskas" && "Laporan Arus Kas Syariah"}
                   {activeReport === "ekuitas" && "Laporan Perubahan Ekuitas"}
                   {activeReport === "zis" && "Laporan Sumber dan Pengalokasian Dana ZIS"}
                   {activeReport === "calk" && "Catatan Atas Laporan Keuangan (CALK)"}
                </p>

                {/* Print Content Table */}
                <div className="space-y-2 pr-1 select-all font-mono text-[11px]">
                  {activeReport === "neraca" && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between"><span>Kas dan Bank Wadiah</span><span>Rp {financials.kas.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Piutang Murabahah</span><span>Rp {financials.piutang.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Persediaan Thayyib</span><span>Rp {financials.persediaan.toLocaleString()}</span></div>
                      <div className="flex justify-between border-t border-zinc-300 font-bold pt-1 text-zinc-900"><span>TOTAL ASET</span><span>Rp {financials.totalAssets.toLocaleString()}</span></div>
                      
                      <div className="pt-2 border-t mt-2">
                        <div className="flex justify-between"><span>Hutang Supplier Halal</span><span>Rp {financials.hutang.toLocaleString()}</span></div>
                        <div className="flex justify-between text-amber-800"><span>Dana Syirkah Temporer (DST)</span><span>Rp {financials.dst.toLocaleString()}</span></div>
                        <div className="flex justify-between"><span>Modal Disetor Pemilik</span><span>Rp {financials.modal.toLocaleString()}</span></div>
                        <div className="flex justify-between"><span>Laba Ditahan Berjalan</span><span>Rp {(financials.labaBersih - financials.zakatCorporate).toLocaleString()}</span></div>
                        <div className="flex justify-between border-t border-zinc-300 font-bold pt-1 text-[#0F5132]"><span>TOTAL PASIVA</span><span>Rp {financials.totalPasiva.toLocaleString()}</span></div>
                      </div>
                    </div>
                  )}

                  {activeReport === "labarugi" && (
                    <div className="space-y-2">
                      <div className="flex justify-between"><span>Pendapatan Operasional</span><span>Rp {(financials.labaBersih * 3).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Harga Pokok Penjualan (HPP)</span><span>-Rp {(financials.labaBersih * 1.5).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Beban Sertifikasi Halal</span><span>-Rp 850.000</span></div>
                      <div className="flex justify-between font-bold border-t pt-1"><span>Laba Operasi Sebelum Zakat</span><span>Rp {financials.labaBersih.toLocaleString()}</span></div>
                      <div className="flex justify-between text-amber-700"><span>Zakat Maal Perusahaan (2.5%)</span><span>-Rp {financials.zakatCorporate.toLocaleString()}</span></div>
                      <div className="flex justify-between font-black text-emerald-900 border-t border-b py-1"><span>SISA LABA DIALOKASIKAN</span><span>Rp {(financials.labaBersih - financials.zakatCorporate).toLocaleString()}</span></div>
                    </div>
                  )}

                  {activeReport === "aruskas" && (
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>Arus Kas Masuk Operasional</span><span>Rp {(financials.labaBersih * 3).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Arus Kas Keluar Operasional</span><span>-Rp {(financials.labaBersih * 1.5).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Kas Keluar Investasi Mesin</span><span>-Rp 7.500.000</span></div>
                      <div className="flex justify-between"><span>Dana Syirkah Temporer Masuk</span><span>Rp {financials.dst.toLocaleString()}</span></div>
                      <div className="flex justify-between font-bold border-t border-b py-1 mt-1"><span>Kenaikan Bersih Kas Berjalan</span><span>Rp {(financials.kas - 8000000).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Kas dan Bank Akhir Periode</span><span>Rp {financials.kas.toLocaleString()}</span></div>
                    </div>
                  )}

                  {activeReport === "ekuitas" && (
                    <div className="space-y-2">
                      <div className="flex justify-between"><span>Modal Berkah Awal</span><span>Rp 110.000.000</span></div>
                      <div className="flex justify-between"><span>Laba Bersih Setelah Pajak & Zakat</span><span>Rp {(financials.labaBersih - financials.zakatCorporate).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Dividen Bagi Hasil Pembeli</span><span>-Rp 3.500.000</span></div>
                      <div className="flex justify-between font-bold border-t border-b py-1 text-[#0F5132]"><span>Modal Ekuitas Akhir</span><span>Rp {(financials.modal + financials.labaBersih - financials.zakatCorporate - 3500000).toLocaleString()}</span></div>
                    </div>
                  )}

                  {activeReport === "zis" && (
                    <div className="space-y-2">
                      <div className="flex justify-between font-bold text-amber-800"><span>Total Sumber Zakat Korporasi & Auto-ZIS</span><span>Rp {(financials.zakatCorporate + 818550 + 1250000).toLocaleString()}</span></div>
                      <div className="flex justify-between font-bold text-emerald-800"><span>Penyaluran Mustahik Asnaf Fakir/Disabilitas</span><span>-Rp {(financials.disbursedZakat + financials.disbursedInfak).toLocaleString()}</span></div>
                      <div className="flex justify-between font-black border-t-2 py-1 text-center bg-zinc-100"><span>SALDO ESCROW BULANAN</span><span>Rp {(financials.zakatCorporate + 818550 + 1250000 - financials.disbursedZakat - financials.disbursedInfak).toLocaleString()}</span></div>
                    </div>
                  )}

                  {activeReport === "calk" && (
                    <div className="space-y-2 leading-relaxed font-sans text-[10px] text-zinc-500">
                      <p>&bull; <strong>Kebijakan Akuntansi</strong>: Seluruh transaksi dilarang keras berasaskan riba maysir gharar.</p>
                      <p>&bull; <strong>Nisab Zakat Maal</strong>: 85 Gram Emas terpenuhi murni sehingga zakat corporate 2.5% wajib disalurkan secepatnya ke BAZNAS.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Compliance Signatures Row */}
              <div className="pt-6 border-t font-sans grid grid-cols-3 gap-4 text-center text-[10px] text-zinc-650">
                <div className="space-y-12">
                  <span>Penyusun Laba,</span>
                  <div className="text-zinc-900">
                    <p className="font-extrabold underline">Sarah Aminah, A.Ak</p>
                    <p className="text-zinc-500 text-[8px]">Akuntan (MUI Regent)</p>
                  </div>
                </div>
                <div className="space-y-12">
                  <span>Dewan Pengawas Fiqih,</span>
                  <div className="text-zinc-900">
                    <p className="font-extrabold underline">Ustadz Lukman Hakim, M.E.I</p>
                    <p className="text-zinc-500 text-[8px]">Ketua DPS Tazkia {opsiWtp && "• [STATUS: WTP SYARIAH Approved]"}</p>
                  </div>
                </div>
                <div className="space-y-12">
                  <span>Direktur Pengesah,</span>
                  <div className="text-zinc-900">
                    <p className="font-extrabold underline">Hendra Wijaya, MBA</p>
                    <p className="text-zinc-500 text-[8px]">CEO Almaz Chicken</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Print action buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200">
              <button
                onClick={() => setShowPdfModal(false)}
                className="px-4 py-2 border border-zinc-300 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              >
                Tutup Pratinjau
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-2.5 bg-almaz-green hover:bg-almaz-green-dark text-almaz-gold font-extrabold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-lg shadow-almaz-green/10"
              >
                <Printer className="h-4 w-4" />
                <span>Mulai Cetak Dokumen (PDF)</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
