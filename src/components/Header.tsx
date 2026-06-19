import { 
  Bell, 
  Search, 
  Calendar, 
  User, 
  ShieldCheck, 
  RefreshCw 
} from "lucide-react";
import { useState, useEffect } from "react";

interface HeaderProps {
  activeMenu: string;
  auditScore: number;
}

export default function Header({ activeMenu, auditScore }: HeaderProps) {
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          year: "numeric",
          month: "short",
          day: "numeric",
        }) + " • " + now.toLocaleTimeString("id-ID", { hour12: false }) + " WIB"
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getMenuHeading = () => {
    switch (activeMenu) {
      case "overview": return "Kilas Balik Ekosistem (Overview)";
      case "sales": return "Bilik Kasir Halal POS & Transaksi";
      case "sharia": return "Akuntansi Syariah & Pembiayaan";
      case "insights": return "Sheikh Al-Almaz AI Insights";
      case "inventory": return "Gudang Logistik & Jaminan Mutu Halal";
      case "audit": return "Evaluasi Kepatuhan & Audit Syariah";
      case "settings": return "Konfigurasi Sistem Almaz";
      default: return "Dashboard ALMAZ CHICKEN";
    }
  };

  const getMenuSubheading = () => {
    switch (activeMenu) {
      case "overview": return "Pantau metriks kesehatan bisnis kuliner halal terintegrasi kecerdasan buatan.";
      case "sales": return "Simulasikan transaksi pesanan bebas Riba dengan Auto-Zakat 2.5% teralokasi langsung.";
      case "sharia": return "Hitung kemitraan Mudharabah & Murabahah murni berdasarkan kaidah ushul fiqh.";
      case "insights": return "Konsultasikan data operasional dengan asisten kepatuhan syariah bertenaga Google Gemini AI.";
      case "inventory": return "Lacak masa kedaluwarsa dokumen sertifikasi halal MUI dan logistik krusial dapur.";
      case "audit": return "Kelola daftar kendali kepatuhan ekosistem secara berkala demi menjaga ketat kelayakan tayang.";
      case "settings": return "Kelola data dewan pengawas syariah, parameter kalkulasi pajak penyucian, dan informasi resto.";
      default: return "Kuliner halal berbasis AI dan Akuntasi Syariah.";
    }
  };

  return (
    <header className="sticky top-0 z-50 flex h-18 w-full items-center justify-between border-b border-zinc-200/80 bg-white/80 px-8 backdrop-blur-md">
      {/* Search & Dynamic Menu Description */}
      <div>
        <h2 className="font-display text-lg font-bold text-almaz-green-dark tracking-tight">
          {getMenuHeading()}
        </h2>
        <p className="text-xs text-zinc-500 font-sans mt-0.5">
          {getMenuSubheading()}
        </p>
      </div>

      {/* Utilities */}
      <div className="flex items-center gap-5">
        {/* Real-time Syariah Clock */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#f5f5f3] rounded-lg border border-zinc-200 text-[11px] font-mono text-zinc-600">
          <Calendar className="h-3.5 w-3.5 text-zinc-500" />
          <span>{timeStr || "Tazkia Syariah Clock"}</span>
        </div>

        {/* Global Halal Integrity Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-almaz-green/5 rounded-lg border border-almaz-green/20">
          <ShieldCheck className="h-4 w-4 text-almaz-green shrink-0" />
          <span className="text-xs font-semibold text-almaz-green-dark">
            Kompatibilitas: {auditScore}%
          </span>
        </div>

        {/* User Profile Info - Dedicated to sarahdiningsih */}
        <div className="flex items-center gap-3 border-l border-zinc-200 pl-5">
          <div className="text-right">
            <p className="text-xs font-bold text-zinc-800 font-display">Sarah Diningsih</p>
            <p className="text-[10px] text-zinc-400 font-mono">Tazkia Syariah Auditor</p>
          </div>
          <div className="h-9 w-9 rounded-full bg-almaz-green text-almaz-gold flex items-center justify-center font-bold text-sm border-2 border-almaz-gold/30">
            SD
          </div>
        </div>
      </div>
    </header>
  );
}
