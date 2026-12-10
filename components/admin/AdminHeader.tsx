import { LogOut, RotateCcw, Download, Maximize, Minimize, Settings, Clock3, ShieldCheck } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export default function AdminHeader({ waktu, isFullscreen, toggleFullScreen, handleReset, handleExportCSV, getCurrentDate, onOpenSettings, onLogout }: any) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shrink-0 z-30 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[76px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-white border border-slate-100 shadow-sm p-1.5 flex items-center justify-center shrink-0">
            <img src="/logoBPS.jpg" alt="Logo BPS" className="max-h-full max-w-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 truncate">Panel Operator PST</h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700"><ShieldCheck size={11}/> Admin</span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">BPS Kota Probolinggo</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden lg:block text-right mr-1">
            <p className="text-[10px] font-semibold text-slate-500">{getCurrentDate()}</p>
            <p className="flex items-center justify-end gap-1.5 text-sm font-bold text-slate-800 tabular-nums"><Clock3 size={13} className="text-blue-700"/>{waktu || '00:00:00'}</p>
          </div>
          <div className="hidden lg:block h-8 w-px bg-slate-200 mx-1" />
          <button onClick={toggleFullScreen} className="h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors" title="Layar penuh">
            {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>
          <button onClick={handleReset} className="h-9 sm:h-10 px-3 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 flex items-center gap-2 font-semibold text-xs transition-colors">
            <RotateCcw size={14} /> <span className="hidden sm:inline">Reset</span>
          </button>
          <button onClick={handleExportCSV} className="h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-2 font-semibold text-xs transition-colors shadow-sm shadow-blue-900/15">
            <Download size={14} /> <span className="hidden sm:inline">Export Excel</span>
          </button>
          <div className="relative" ref={dropdownRef}>
            <button onClick={() => setShowDropdown(!showDropdown)} className="h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors" title="Pengaturan & Akun"><Settings size={17}/></button>
            {showDropdown && <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <button onClick={() => { setShowDropdown(false); onOpenSettings(); }} className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"><Settings size={15} className="text-blue-700"/> Pengaturan Display</button>
              <div className="h-px bg-slate-100 my-1"/>
              <button onClick={() => { setShowDropdown(false); onLogout(); }} className="w-full px-4 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"><LogOut size={15}/> Keluar dari Panel</button>
            </div>}
          </div>
        </div>
      </div>
    </header>
  );
}
