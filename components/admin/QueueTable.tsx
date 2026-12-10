'use client';
import { Play, RotateCcw, CheckCircle2, History, CircleDot, Users } from 'lucide-react';

export default function QueueTable({ queues, loading, handlePanggil, handlePanggilUlang, handleSelesai, onOpenHistory }: any) {
  const activeQueues = queues.filter((q: any) => q.status !== 'Selesai');
  return <section className="flex-1 min-w-0 bg-white border border-slate-200/80 rounded-2xl shadow-[0_3px_14px_rgba(15,23,42,0.035)] flex flex-col overflow-hidden min-h-[420px]">
    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
      <div><div className="flex items-center gap-2.5"><h3 className="text-sm font-bold text-slate-900">Antrean Aktif</h3><span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100"><CircleDot size={10} className="text-emerald-600 animate-pulse"/><span className="text-[9px] font-bold text-emerald-700 uppercase tracking-wider">Live</span></span></div><p className="text-[11px] text-slate-400 mt-1">Kelola antrean dan panggilan pelayanan</p></div>
      <button onClick={onOpenHistory} className="flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-slate-600 hover:text-blue-700 rounded-xl text-[11px] font-semibold transition-colors whitespace-nowrap"><History size={14}/> <span className="hidden sm:inline">Riwayat Antrean</span><span className="sm:hidden">Riwayat</span></button>
    </div>
    <div className="flex-1 overflow-auto custom-scrollbar">
      <table className="w-full text-left border-collapse min-w-[680px]">
        <thead><tr className="bg-slate-50/90 text-slate-500 text-[10px] font-bold uppercase tracking-wider sticky top-0 z-10 border-b border-slate-100"><th className="px-5 py-3 text-center w-28">Nomor</th><th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Nama Tamu</th><th className="px-4 py-3">Jenis Layanan</th><th className="px-4 py-3 text-center">Status</th><th className="px-5 py-3 text-center">Aksi</th></tr></thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {activeQueues.length === 0 ? <tr><td colSpan={6} className="py-16 text-center"><div className="mx-auto h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 mb-3"><Users size={22}/></div><p className="text-sm font-semibold text-slate-600">Belum ada antrean aktif</p><p className="text-[11px] text-slate-400 mt-1">Antrean baru akan muncul secara otomatis di sini.</p></td></tr> : activeQueues.map((q: any) => <tr key={q.id} className="hover:bg-blue-50/40 transition-colors">
            <td className="px-5 py-3.5 text-center"><span className="inline-flex min-w-14 justify-center rounded-lg bg-blue-50 px-2.5 py-2 text-sm font-extrabold text-blue-800">{q.queue_number}</span></td>
            <td className="px-4 py-3.5 text-slate-500 font-medium whitespace-nowrap">{new Date(q.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
            <td className="px-4 py-3.5 font-semibold text-slate-800">{q.guest_name}</td><td className="px-4 py-3.5 text-slate-600">{q.service_type}</td>
            <td className="px-4 py-3.5 text-center"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${q.status === 'Dipanggil' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}><span className={`h-1.5 w-1.5 rounded-full ${q.status === 'Dipanggil' ? 'bg-amber-500' : 'bg-slate-400'}`}/>{q.status}</span></td>
            <td className="px-5 py-3.5"><div className="flex items-center justify-center gap-1.5">{q.status === 'Menunggu' ? <button onClick={() => handlePanggil(q)} className="h-8 w-8 flex items-center justify-center bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors" title="Panggil antrean"><Play size={15}/></button> : <button onClick={() => handlePanggilUlang(q)} className="h-8 w-8 flex items-center justify-center bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition-colors" title="Panggil ulang"><RotateCcw size={15}/></button>}<button onClick={() => handleSelesai(q.id)} className="h-8 w-8 flex items-center justify-center bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors" title="Tandai selesai"><CheckCircle2 size={16}/></button></div></td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-[10px] text-slate-400"><span>Menampilkan antrean yang belum selesai</span><span className="font-semibold text-slate-500">{activeQueues.length} antrean aktif</span></div>
  </section>;
}
