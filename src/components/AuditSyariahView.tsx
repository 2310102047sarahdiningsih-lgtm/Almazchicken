import { useState } from "react";
import { ShariaAuditTask } from "../types";
import { 
  FileCheck, 
  Check, 
  User, 
  ShieldCheck, 
  HelpCircle, 
  FileText, 
  Clipboard, 
  AlertCircle,
  Plus
} from "lucide-react";

interface AuditProps {
  auditTasks: ShariaAuditTask[];
  onToggleTask: (id: string) => void;
  onAddAuditTask: (newT: ShariaAuditTask) => void;
}

export default function AuditSyariahView({ auditTasks, onToggleTask, onAddAuditTask }: AuditProps) {
  const [taskName, setTaskName] = useState("");
  const [taskCat, setTaskCat] = useState<ShariaAuditTask["category"]>("Cooking Process");
  const [desc, setDesc] = useState("");
  const [remarks, setRemarks] = useState("");

  const handleAddTask = () => {
    if (!taskName) return;

    const newTask: ShariaAuditTask = {
      id: `aud${auditTasks.length + 1}`,
      category: taskCat,
      task: taskName,
      description: desc,
      isChecked: false,
      auditorRemarks: remarks || undefined,
      updatedAt: new Date().toISOString().slice(0, 10)
    };

    onAddAuditTask(newTask);
    setTaskName("");
    setDesc("");
    setRemarks("");
  };

  const totalTasks = auditTasks.length;
  const completedTasks = auditTasks.filter(t => t.isChecked).length;
  const score = Math.round((completedTasks / (totalTasks || 1)) * 100);

  return (
    <div className="space-y-8 animate-fade-in text-zinc-800">
      
      {/* Visual dynamic compliance meter */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Compliance Meter Box (col-span-1) */}
        <div className="premium-glass p-6 rounded-2xl bg-[#0a3320] text-white border border-almaz-gold/30 flex flex-col justify-between min-h-64 relative overflow-hidden">
          <div className="absolute top-[-40px] right-[-40px] h-36 w-36 bg-almaz-gold/10 rounded-full blur-3xl"></div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-almaz-gold font-bold">Laporan audit Mutakhir</span>
            <h3 className="font-display font-bold text-lg text-white mt-1">Status Kepatuhan Halal</h3>
          </div>
          
          <div className="my-6">
            <h1 className="font-display font-extrabold text-5xl text-almaz-gold font-mono tracking-tight">{score}%</h1>
            <p className="text-xs text-zinc-300 mt-2 font-semibold">Tingkat Mutu Thayyiban & Syar'i Selaras</p>
            <div className="w-full bg-almaz-green/35 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-almaz-gold h-2 transition-all duration-300" style={{ width: `${score}%` }}></div>
            </div>
          </div>

          <div className="text-[11px] text-zinc-400 font-mono">
            <span>{completedTasks} dari {totalTasks} SOP Berhasil Terverifikasi</span>
          </div>
        </div>

        {/* Right Info: Sharia expert auditor card (col-span-2) */}
        <div className="lg:col-span-2 premium-glass p-6 rounded-2xl bg-white border border-zinc-200">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-150 mb-4 text-[#0F5132]">
            <User className="h-5 w-5" />
            <h4 className="font-display font-extrabold text-sm uppercase tracking-wider">Dewan Auditor Penilai (Audit Board)</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-150 text-xs">
              <p className="font-bold text-zinc-800">Lembaga Penilai & Kampus Terafiliasi</p>
              <p className="text-zinc-500 mt-1">Institut Agama Islam (IAI) Tazkia, Sentul City.</p>
              <div className="my-3 border-t border-zinc-200"></div>
              <ul className="space-y-1.5 font-mono text-[11px] text-zinc-650">
                <li>• Kurikulum: Akuntansi Syariah Makro</li>
                <li>• BPJPH Registrasi No: 31-1049-A</li>
                <li>• Sertifikat Penyelia Halal: No. 1290381029</li>
              </ul>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-150 text-xs">
              <p className="font-bold text-zinc-800">Auditor Utama Bertugas</p>
              <div className="flex items-center gap-2.5 mt-2">
                <div className="h-9 w-9 rounded-full bg-almaz-green text-almaz-gold flex items-center justify-center font-bold font-display">
                  SD
                </div>
                <div>
                  <p className="font-bold text-zinc-850">Sarah Diningsih</p>
                  <p className="text-[10px] text-zinc-400 font-mono">NIM: 2310102047 • Tazkia</p>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 mt-2 italic font-sans leading-relaxed">
                "Setiap item menu dicocokkan dengan audit thaharah kitchen guna memastikan kehalalan murni dari hulu ke hilir."
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Main Checklist Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Interactive Checklist list (col-span-2) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
            <div>
              <h3 className="font-display font-semibold text-sm text-almaz-green-dark">Pilar Jaminan Halal & Kepatuhan Keuangan</h3>
              <p className="text-xs text-zinc-400">Verifikasi aktual dengan melakukan klik pada kotak centang jika SOP terpenuhi.</p>
            </div>
            <span className="text-xs font-mono font-medium text-zinc-500">
              {auditTasks.length} Kendali
            </span>
          </div>

          <div className="space-y-3">
            {auditTasks.map((task) => (
              <div 
                key={task.id}
                className={`p-4 rounded-xl border transition-all duration-200 flex items-start justify-between gap-4 ${
                  task.isChecked 
                    ? 'bg-emerald-50/40 border-emerald-500/20 hover:border-emerald-500/40' 
                    : 'bg-white border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input 
                    type="checkbox"
                    checked={task.isChecked}
                    onChange={() => onToggleTask(task.id)}
                    className="h-4 w-4 bg-[#fbfbfa] text-[#0F5132] accent-[#0F5132] shrink-0 mt-1 cursor-pointer"
                  />
                  <div className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded font-semibold">
                        {task.category}
                      </span>
                      <span className="text-[9px] text-zinc-400 font-mono">Tgl: {task.updatedAt}</span>
                    </div>
                    <p className={`font-sans font-bold text-xs mt-1.5 ${task.isChecked ? 'line-through text-zinc-400' : 'text-zinc-800'}`}>
                      {task.task}
                    </p>
                    <p className="text-zinc-500 text-[11px] mt-1 leading-relaxed pr-6">{task.description}</p>
                    
                    {task.auditorRemarks && (
                      <div className="mt-2.5 p-2 bg-[#fcfcfa] rounded-lg border border-zinc-200/60 text-[10px] text-zinc-650 italic flex items-start gap-1">
                        <span className="font-bold text-almaz-green shrink-0 font-mono">CATATAN:</span>
                        <span>{task.auditorRemarks}</span>
                      </div>
                    )}
                  </div>
                </div>

                <span className={`inline-flex h-2 w-2 rounded-full shrink-0 mt-1.5 ${task.isChecked ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
              </div>
            ))}
          </div>
        </div>

        {/* Right columns: Add new SOP task */}
        <div className="space-y-6">
          <div className="premium-glass p-6 rounded-2xl border border-almaz-green/10 bg-white">
            <h3 className="font-display font-semibold text-sm text-almaz-green-dark border-b border-zinc-100 pb-3 font-bold flex items-center gap-1.5">
              <Clipboard className="h-4 w-4 text-almaz-gold" />
              <span>Regulasi SOP Baru</span>
            </h3>

            <div className="space-y-4 mt-4">
              <div className="text-xs font-sans">
                <label className="block text-zinc-500 font-medium mb-1">Judul SOP / Kendali</label>
                <input 
                  type="text" 
                  placeholder="Contoh: Pisahkan peniris ayam..." 
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green"
                />
              </div>

              <div className="text-xs">
                <label className="block text-zinc-500 font-medium mb-1">Kategori Pilar</label>
                <select 
                  value={taskCat} 
                  onChange={(e) => setTaskCat(e.target.value as any)}
                  className="w-full px-2 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none"
                >
                  <option value="Supply Chain">Rantai Pasok (Supply Chain)</option>
                  <option value="Cooking Process">Proses Pembuatan (Cooking Process)</option>
                  <option value="Financial & Pricing">Keuangan & Harga (Financial & Pricing)</option>
                  <option value="Social Responsibility">Tanggung Jawab Sosial (Social)</option>
                </select>
              </div>

              <div className="text-xs">
                <label className="block text-zinc-500 font-medium mb-1">Deskripsi & Syarat SOP</label>
                <textarea 
                  placeholder="Deskripsikan cara kepatuhan ini diwujudkan oleh tim kitchen/accounting..." 
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green resize-none font-sans"
                />
              </div>

              <div className="text-xs">
                <label className="block text-zinc-500 font-medium mb-1">Catatan Auditor (Remarks)</label>
                <input 
                  type="text" 
                  placeholder="Catatan tambahan bagi dewan syariah..." 
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-almaz-green"
                />
              </div>

              <button
                onClick={handleAddTask}
                disabled={!taskName}
                className="w-full pointer-events-auto py-2.5 bg-[#0F5132] hover:bg-[#09311e] disabled:bg-zinc-300 disabled:cursor-not-allowed text-almaz-gold font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2 font-display"
              >
                <Plus className="h-4 w-4" />
                <span>Terbitkan SOP</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
