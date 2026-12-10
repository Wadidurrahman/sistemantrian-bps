'use client';
import { Users, Clock3, CheckCircle2, BellRing, ArrowUpRight } from 'lucide-react';

export default function StatsCards({ stats, registrationsCount, onOpenDataMasuk, isHighlight = false }: any) {
  const cards = [
    { title: 'Total Antrean', value: stats.total, note: 'Terdaftar hari ini', icon: Users, tone: 'blue' },
    { title: 'Sedang Menunggu', value: stats.waiting, note: 'Menanti pelayanan', icon: Clock3, tone: 'amber' },
    { title: 'Antrean Selesai', value: stats.finished, note: 'Pelayanan dituntaskan', icon: CheckCircle2, tone: 'emerald' },
  ];
  const tones: Record<string, string> = { blue: 'bg-blue-50 text-blue-700', amber: 'bg-amber-50 text-amber-700', emerald: 'bg-emerald-50 text-emerald-700' };
  return <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 shrink-0">
    {cards.map(({ title, value, note, icon: Icon, tone }) => <div key={title} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_3px_14px_rgba(15,23,42,0.035)] flex items-center justify-between min-h-[116px]">
      <div><p className="text-xs font-semibold text-slate-500">{title}</p><p className="text-3xl font-extrabold tracking-tight text-slate-900 mt-2 tabular-nums">{value}</p><p className="text-[10px] text-slate-400 font-medium mt-1">{note}</p></div>
      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${tones[tone]}`}><Icon size={23}/></div>
    </div>)}
    <button onClick={onOpenDataMasuk} className={`text-left bg-white border rounded-2xl p-5 shadow-[0_3px_14px_rgba(15,23,42,0.035)] flex items-center justify-between min-h-[116px] transition-all hover:-translate-y-0.5 hover:shadow-md group ${isHighlight ? 'relative z-[50] ring-4 ring-indigo-200 border-indigo-300 shadow-xl' : 'border-slate-200/80 hover:border-indigo-200'}`}>
      <div><div className="flex items-center gap-2"><p className="text-xs font-semibold text-slate-500">Data Tamu Masuk</p>{registrationsCount > 0 && <span className="rounded-full bg-rose-100 text-rose-700 px-2 py-0.5 text-[9px] font-bold">BARU</span>}</div><p className="text-3xl font-extrabold tracking-tight text-slate-900 mt-2 tabular-nums">{registrationsCount}</p><p className="text-[10px] text-slate-400 font-medium mt-1">Lihat data buku tamu</p></div>
      <div className="relative h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center group-hover:bg-indigo-100"><BellRing size={22}/>{registrationsCount > 0 && <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">{registrationsCount}</span>}</div>
      <ArrowUpRight size={14} className="absolute right-4 bottom-4 text-slate-300 group-hover:text-indigo-600"/>
    </button>
  </div>;
}
