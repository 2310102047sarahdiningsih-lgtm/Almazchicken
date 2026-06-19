import { 
  LayoutDashboard, 
  TrendingUp, 
  Coins, 
  Sparkles, 
  Boxes, 
  FileCheck, 
  Settings as SettingsIcon,
  ChevronRight,
  ShieldCheck
} from "lucide-react";

interface SidebarProps {
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
}

export default function Sidebar({ activeMenu, setActiveMenu }: SidebarProps) {
  const menuItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, color: "hover:text-almaz-gold" },
    { id: "sales", label: "Sales POS", icon: TrendingUp, color: "hover:text-almaz-gold" },
    { id: "sharia", label: "Sharia Finance", icon: Coins, color: "hover:text-almaz-gold" },
    { id: "insights", label: "AI Insights", icon: Sparkles, color: "text-almaz-gold font-semibold" },
    { id: "inventory", label: "Inventory Halal", icon: Boxes, color: "hover:text-almaz-gold" },
    { id: "audit", label: "Audit Syariah", icon: FileCheck, color: "hover:text-almaz-gold" },
    { id: "settings", label: "Settings", icon: SettingsIcon, color: "hover:text-almaz-gold" }
  ];

  return (
    <aside id="almaz-sidebar" className="w-72 bg-almaz-green-dark text-white flex flex-col justify-between border-r border-almaz-green/30 min-h-screen sticky top-0">
      {/* Brand & Logo */}
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-almaz-gold via-yellow-500 to-amber-600 flex items-center justify-center shadow-lg shadow-almaz-gold/10">
            <span className="font-display font-extrabold text-xl text-almaz-green-dark">A</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
              ALMAZ <span className="text-almaz-gold">CHICKEN</span>
            </h1>
            <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-mono">
              Halal AI & Syariah FinTech
            </p>
          </div>
        </div>

        {/* Shariah Advisory Board verification badge */}
        <div className="mt-6 p-3 bg-almaz-green/30 rounded-xl border border-almaz-gold/20 flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-almaz-gold shrink-0 animate-pulse" />
          <div className="text-[11px] text-zinc-300">
            <p className="font-semibold text-white">DPS Certified</p>
            <p className="text-[10px] text-zinc-400">Compliance No: AZ-2026</p>
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="mt-8 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition-all duration-200 group relative ${
                  isActive 
                    ? "bg-almaz-green text-almaz-gold font-medium border-l-4 border-almaz-gold pl-3" 
                    : "text-zinc-300 hover:bg-almaz-green/20 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4 border-zinc-50 border-spacing-1 w-4 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? "text-almaz-gold" : "text-zinc-400 group-hover:text-zinc-200"
                  }`} />
                  <span>{item.label}</span>
                </div>
                {item.id === "insights" && !isActive && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-almaz-gold opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-almaz-gold"></span>
                  </span>
                )}
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-almaz-gold" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Decorative Shariah Quote or Footing Footer */}
      <div className="p-6 border-t border-almaz-green/30">
        <div className="p-3 bg-zinc-900/40 rounded-lg text-center">
          <p className="italic text-[10px] text-zinc-400 font-serif leading-relaxed">
            "Carilah harta dunia dengan cara yang suci agar hidup diberkahi Allah SWT"
          </p>
          <span className="block mt-1 text-[8px] text-[var(--color-almaz-gold)] font-mono">
            — Fiqh Muamalat Standard
          </span>
        </div>
        <p className="text-[10px] text-center text-zinc-500 mt-4 font-mono">
          Almaz OS v2.0 • Tazkia Syariah
        </p>
      </div>
    </aside>
  );
}
