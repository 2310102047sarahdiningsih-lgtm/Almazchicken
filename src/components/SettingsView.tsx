import { useState } from "react";
import { 
  Settings as SettingsIcon, 
  User, 
  ShieldCheck, 
  Percent, 
  Sliders, 
  HelpCircle, 
  ArrowRight,
  Database,
  Plus,
  Trash2
} from "lucide-react";

export default function SettingsView() {
  const [zakatRate, setZakatRate] = useState(2.5);
  const [purificationRate, setPurificationRate] = useState(0.5);
  const [activeModel, setActiveModel] = useState("gemini-3.5-flash");
  
  const [advisers, setAdvisers] = useState([
    { name: "Prof. Dr. Irfan Syauqi Beik", role: "Ketua Dewan Pengawas Syariah", affiliation: "IAI Tazkia" },
    { name: "Dr. Sarah Diningsih", role: "Fasilitator Penjamin Halal Utama", affiliation: "Kemenag BPJPH" },
    { name: "Murniati Mukhlisin, M.Acc", role: "Konsultan Akuntansi Lembaga Syariah", affiliation: "Tazkia Fellow" }
  ]);

  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("Anggota Pengawas");
  
  const handleAddAdviser = () => {
    if (!newName) return;
    setAdvisers([...advisers, {
      name: newName,
      role: newRole,
      affiliation: "Dewan Kehormatan Tazkia"
    }]);
    setNewName("");
  };

  const handleRemoveAdviser = (index: number) => {
    setAdvisers(advisers.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-805">
      
      {/* 2 column grid of settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (col-span-2): Fiqh Calculus Parameter controls */}
        <div className="lg:col-span-2 space-y-6">
          <div className="premium-glass p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-150 text-[#0F5132]">
              <Sliders className="h-5 w-5" />
              <h3 className="font-display font-semibold text-sm">Konfigurasi Parameter Fiqh & Zakat</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Parameter 1: Zakat Rate */}
              <div className="space-y-2 text-xs">
                <label className="text-zinc-500 font-medium">Tarif Zakat Maal Perniagaan (Preset Syariah)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400 font-bold">%</span>
                  <input 
                    type="number" 
                    step="0.1"
                    value={zakatRate}
                    onChange={(e) => setZakatRate(parseFloat(e.target.value) || 0)}
                    className="w-full pl-8 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-almaz-green font-mono font-bold"
                  />
                </div>
                <p className="text-[10px] text-zinc-400">Rasional hukum: Fatwa MUI No 4 Tahun 2003 menetapkan zakat perniagaan sebesar 2.5% dari profit bersih.</p>
              </div>

              {/* Parameter 2: Purification rate */}
              <div className="space-y-2 text-xs">
                <label className="text-zinc-500 font-medium">Batas Tarif Dana Penyucian Riba (Purification)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400 font-bold">%</span>
                  <input 
                    type="number" 
                    step="0.05"
                    value={purificationRate}
                    onChange={(e) => setPurificationRate(parseFloat(e.target.value) || 0)}
                    className="w-full pl-8 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-almaz-green font-mono font-bold"
                  />
                </div>
                <p className="text-[10px] text-zinc-400">Penyisihan paksa bunga atau keganjilan transaksi tidak syar'i langsung ke Baitul Maal.</p>
              </div>

              {/* Parameter 3: AI Engine model selective */}
              <div className="space-y-2 text-xs">
                <label className="text-zinc-500 font-medium font-bold text-almaz-green-light">Model Otak Kecerdasan Almaz AI</label>
                <select 
                  value={activeModel}
                  onChange={(e) => setActiveModel(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-almaz-green font-semibold"
                >
                  <option value="gemini-3.5-flash">Google Gemini 3.5 Flash (Saran Cepat & Hemat)</option>
                  <option value="gemini-3.1-pro-preview">Google Gemini 3.1 Pro (Akurasi Hukum Fiqh Tinggi)</option>
                </select>
                <p className="text-[10px] text-zinc-400">Pilihan model memengaruhi kecepatan dan pemahaman kovenan fiqh muamalat.</p>
              </div>

              <div className="p-3 bg-[#fcfcfa] rounded-xl border border-zinc-150 text-[11px] flex flex-col justify-center">
                <p className="font-bold text-zinc-700">Skema Penyimpanan Lokal</p>
                <p className="text-zinc-500 mt-1">Draf transaksi kovenan kasir disimpan sementara pada LocalStorage agar thaharah dan aman.</p>
              </div>

            </div>
          </div>

          {/* Environmental variable documentation section */}
          <div className="premium-glass p-6 rounded-2xl bg-[#0a3320] text-white border border-almaz-gold/25 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-almaz-green/35 text-almaz-gold">
              <Database className="h-5 w-5" />
              <h4 className="font-display font-semibold text-xs tracking-wider uppercase">Variabel Integrasi Almaz OS</h4>
            </div>
            
            <p className="text-xs text-zinc-300 leading-relaxed font-sans">
              ALMAZ CHICKEN terkoneksi secara aman lewat server Cloud. API key dan port diatur otomatis di panel Secrets.
            </p>

            <div className="p-3 bg-zinc-950 rounded-lg font-mono text-[10px] text-emerald-400 space-y-1">
              <p># Variabel Lingkungan Aktif</p>
              <p>APP_PORT=3000</p>
              <p>GEMINI_API_KEY="Injected_from_AI_Studio_Secrets"</p>
              <p>HOST="0.0.0.0"</p>
              <p>AUDIT_ALMAZ_DPS="DPS-TAZKIA-2026"</p>
            </div>
          </div>
        </div>

        {/* Right column: Manage active DPS advisers */}
        <div className="space-y-6">
          <div className="premium-glass p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-100 mb-4 text-[#0F5132]">
              <ShieldCheck className="h-5 w-5 text-almaz-gold shrink-0" />
              <h3 className="font-display font-semibold text-xs uppercase tracking-wider">Dewan Pengawas Syariah (DPS)</h3>
            </div>

            {/* List and remove advisers */}
            <div className="space-y-3">
              {advisers.map((adv, index) => (
                <div key={index} className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-zinc-800">{adv.name}</p>
                    <p className="text-[10px] text-zinc-400 font-mono">{adv.role} • {adv.affiliation}</p>
                  </div>
                  <button 
                    onClick={() => handleRemoveAdviser(index)}
                    className="p-1 hover:bg-red-50 text-red-500 rounded cursor-pointer"
                    title="Hapus Pengawas"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add advisers form */}
            <div className="mt-6 pt-4 border-t border-zinc-150 space-y-3/2">
              <p className="text-[10px] uppercase font-mono tracking-wider text-zinc-400 font-bold block mb-2">Tambah DPS Valid:</p>
              <div className="text-xs space-y-3">
                <input 
                  type="text" 
                  placeholder="Nama Pengawas baru & gelar" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green font-sans"
                />
                
                <select 
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-2 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none"
                >
                  <option value="Ketua Dewan Pengawas">Ketua Dewan Pengawas (DPS)</option>
                  <option value="Anggota Pengawas">Anggota Pengawas Syariah</option>
                  <option value="Ahli Fiqh Kuliner">Praktisi Penyelia Halal</option>
                </select>

                <button
                  onClick={handleAddAdviser}
                  disabled={!newName}
                  className="w-full pointer-events-auto py-2 bg-[#0F5132] hover:bg-[#072517] disabled:bg-zinc-300 disabled:cursor-not-allowed text-almaz-gold font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Dewan DPS</span>
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
