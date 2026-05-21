import React, { useEffect, useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  X,
  Loader2,
  Calendar,
  User as UserIcon,
  CheckCircle2,
  AlertCircle,
  FileText,
  Monitor,
  Building2,
  Layers,
  Link as LinkIcon,
  MapPin,
  Clock,
  Briefcase
} from 'lucide-react';
import api from '../lib/api.ts';
import { useAuthStore } from '../store/useAuthStore.ts';
import { toast } from 'sonner';
import { cn } from '../lib/utils.ts';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getFilteredRowModel,
} from '@tanstack/react-table';

export default function Kegiatan() {
  const [kegiatan, setKegiatan] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [editingKegiatan, setEditingKegiatan] = useState<any>(null);
  const [globalFilter, setGlobalFilter] = useState('');
  const { user } = useAuthStore();
  const canEdit = user?.role === 'admin' || user?.role === 'pengelola';

  const [formData, setFormData] = useState({
    program_id: '',
    nama_kegiatan: '',
    metode_kegiatan: 'offline',
    nama_mitra: '',
    lokasi_kegiatan: '',
    link_kegiatan: '',
    pic: '',
    tanggal_mulai: format(new Date(), 'yyyy-MM-dd'),
    tanggal_selesai: format(new Date(), 'yyyy-MM-dd'),
    jam_mulai: '09:00',
    jam_selesai: '17:00',
    target_peserta_online: 0,
    realisasi_peserta_online: 0,
    target_peserta_offline: 0,
    realisasi_peserta_offline: 0,
    progres: 0,
    status: 'draft',
    output_kegiatan: '',
    kendala: '',
    tindak_lanjut: ''
  });

  const totalTarget = (parseInt(formData.target_peserta_online.toString()) || 0) + (parseInt(formData.target_peserta_offline.toString()) || 0);
  const totalRealisasi = (parseInt(formData.realisasi_peserta_online.toString()) || 0) + (parseInt(formData.realisasi_peserta_offline.toString()) || 0);

  const fetchData = async () => {
    try {
      const [kRes, pRes] = await Promise.all([
        api.get('/kegiatan'),
        api.get('/programs')
      ]);
      setKegiatan(kRes.data);
      setPrograms(pRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.program_id) return toast.error('Please select a program');
    
    try {
      if (editingKegiatan) {
        await api.put(`/kegiatan/${editingKegiatan.id}`, formData);
        toast.success('Kegiatan updated');
      } else {
        await api.post('/kegiatan', formData);
        toast.success('Kegiatan created');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await api.delete(`/kegiatan/${deleteConfirmId}`);
      toast.success('Kegiatan deleted');
      setDeleteConfirmId(null);
      fetchData();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete kegiatan';
      toast.error(message);
    }
  };

  const openEditModal = (k: any) => {
    setEditingKegiatan(k);
    setFormData({
      program_id: k.program_id.toString(),
      nama_kegiatan: k.nama_kegiatan,
      metode_kegiatan: k.metode_kegiatan || 'offline',
      nama_mitra: k.nama_mitra || '',
      lokasi_kegiatan: k.lokasi_kegiatan || '',
      link_kegiatan: k.link_kegiatan || '',
      pic: k.pic,
      tanggal_mulai: format(new Date(k.tanggal_mulai), 'yyyy-MM-dd'),
      tanggal_selesai: format(new Date(k.tanggal_selesai), 'yyyy-MM-dd'),
      jam_mulai: k.jam_mulai || '09:00',
      jam_selesai: k.jam_selesai || '17:00',
      target_peserta_online: k.target_peserta_online || 0,
      realisasi_peserta_online: k.realisasi_peserta_online || 0,
      target_peserta_offline: k.target_peserta_offline || 0,
      realisasi_peserta_offline: k.realisasi_peserta_offline || 0,
      progres: k.progres,
      status: k.status,
      output_kegiatan: k.output_kegiatan || '',
      kendala: k.kendala || '',
      tindak_lanjut: k.tindak_lanjut || ''
    });
    setIsModalOpen(true);
  };

  const columns = useMemo(() => [
    {
      accessorKey: 'nama_kegiatan',
      header: 'Kegiatan',
      cell: (info: any) => (
        <div className="flex flex-col max-w-[200px]">
          <span className="font-bold text-slate-800 truncate">{info.getValue()}</span>
          <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest truncate">{info.row.original.program?.nama_program || 'Tanpa Program'}</span>
        </div>
      )
    },
    {
      accessorKey: 'metode_kegiatan',
      header: 'Metode',
      cell: (info: any) => {
        const val = info.getValue() as string;
        const icons: any = {
          online: <Monitor className="w-3 h-3" />,
          offline: <Building2 className="w-3 h-3" />,
          hybrid: <Layers className="w-3 h-3" />
        };
        const colors: any = {
          online: "bg-blue-50 text-blue-600 border-blue-100",
          offline: "bg-orange-50 text-orange-600 border-orange-100",
          hybrid: "bg-purple-50 text-purple-600 border-purple-100"
        };
        return (
          <div className={cn(
            "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest border w-fit",
            colors[val]
          )}>
            {icons[val]}
            {val}
          </div>
        );
      }
    },
    {
      accessorKey: 'nama_mitra',
      header: 'Mitra',
      cell: (info: any) => (
        <span className="text-xs font-medium text-slate-500">{info.getValue() || '-'}</span>
      )
    },
    {
      accessorKey: 'tanggal_mulai',
      header: 'Jadwal',
      cell: (info: any) => (
        <div className="flex flex-col">
          <div className="text-xs font-bold text-slate-700">
            {format(new Date(info.getValue()), 'dd MMM')} - {format(new Date(info.row.original.tanggal_selesai), 'dd MMM yyyy')}
          </div>
          <div className="text-[10px] font-medium text-slate-400">
            {info.row.original.jam_mulai} - {info.row.original.jam_selesai} WIB
          </div>
        </div>
      )
    },
    {
      accessorKey: 'total_realisasi_peserta',
      header: 'Peserta',
      cell: (info: any) => {
        const row = info.row.original;
        return (
          <div className="flex flex-col">
            <span className="font-bold text-slate-800">{info.getValue()} <span className="text-[10px] text-slate-400 font-normal">/ {row.total_target_peserta}</span></span>
            {row.metode_kegiatan === 'hybrid' && (
              <div className="flex gap-2 text-[9px] font-bold uppercase tracking-tighter text-slate-400 mt-0.5">
                <span>ON: {row.realisasi_peserta_online}</span>
                <span>OFF: {row.realisasi_peserta_offline}</span>
              </div>
            )}
          </div>
        );
      }
    },
    {
      accessorKey: 'progres',
      header: 'Progress',
      cell: (info: any) => (
        <div className="w-24">
          <div className="flex justify-between text-[10px] font-black mb-1 text-slate-400">
            <span>{info.getValue()}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
            <div 
              style={{ width: `${info.getValue()}%` }}
              className={cn(
                "h-full rounded-full",
                info.row.original.status === 'done' ? "bg-emerald-500" : "bg-indigo-500"
              )}
            />
          </div>
        </div>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info: any) => {
        const s = info.getValue();
        const colors: any = {
          done: "bg-emerald-50 text-emerald-600 border-emerald-100",
          on_progress: "bg-amber-50 text-amber-600 border-amber-100",
          delayed: "bg-red-50 text-red-600 border-red-100",
          draft: "bg-slate-50 text-slate-400 border-slate-100"
        };
        return (
          <span className={cn(
            "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
            colors[s] || colors.draft
          )}>
            {s.replace('_', ' ')}
          </span>
        );
      }
    },
    {
      id: 'actions',
      header: '',
      cell: (info: any) => canEdit && (
        <div className="flex items-center justify-end gap-1">
          <button 
            onClick={() => openEditModal(info.row.original)}
            className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setDeleteConfirmId(info.row.original.id)}
            className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ], [canEdit]);

  const table = useReactTable({
    data: kegiatan,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search kegiatan..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-50 transition-all font-medium text-sm"
          />
        </div>
        {canEdit && (
          <button 
            onClick={() => {
              setEditingKegiatan(null);
              setFormData({ program_id: '', nama_kegiatan: '', metode_kegiatan: 'offline', nama_mitra: '', lokasi_kegiatan: '', link_kegiatan: '', pic: '', tanggal_mulai: format(new Date(), 'yyyy-MM-dd'), tanggal_selesai: format(new Date(), 'yyyy-MM-dd'), jam_mulai: '09:00', jam_selesai: '17:00', target_peserta_online: 0, realisasi_peserta_online: 0, target_peserta_offline: 0, realisasi_peserta_offline: 0, progres: 0, status: 'draft', output_kegiatan: '', kendala: '', tindak_lanjut: '' });
              setIsModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-100"
          >
            <Plus className="w-5 h-5" />
            Add Kegiatan
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id} className="bg-slate-50/50">
                  {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={100} className="px-6 py-10 text-center"><Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" /></td></tr>
              ) : table.getRowModel().rows.length === 0 ? (
                <tr><td colSpan={100} className="px-6 py-10 text-center text-slate-400 font-medium">No records found.</td></tr>
              ) : table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal CRUD */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 sticky top-0 z-10">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">{editingKegiatan ? 'Edit Kegiatan' : 'Add New Kegiatan'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-xl text-slate-400"><X className="w-5 h-5" /></button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Parent Program</label>
                    <select required value={formData.program_id} onChange={(e) => setFormData({...formData, program_id: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-600 font-medium">
                      <option value="">Select a program</option>
                      {programs.map(p => <option key={p.id} value={p.id}>{p.nama_program}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Kegiatan</label>
                    <input required type="text" value={formData.nama_kegiatan} onChange={(e) => setFormData({...formData, nama_kegiatan: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 font-medium" />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Metode Kegiatan</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'online', icon: <Monitor className="w-4 h-4" /> },
                        { id: 'offline', icon: <Building2 className="w-4 h-4" /> },
                        { id: 'hybrid', icon: <Layers className="w-4 h-4" /> }
                      ].map(m => (
                        <button key={m.id} type="button" onClick={() => setFormData({...formData, metode_kegiatan: m.id})} 
                          className={cn("flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all", 
                          formData.metode_kegiatan === m.id ? "bg-indigo-600 text-white border-indigo-600 shadow-md" : "bg-white text-slate-400 border-slate-200")}>
                          {m.icon}
                          {m.id}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Mitra / Stakeholder</label>
                    <input type="text" placeholder="Universitas, Perusahaan, Komunitas..." value={formData.nama_mitra} onChange={(e) => setFormData({...formData, nama_mitra: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 font-medium" />
                  </div>

                  {(formData.metode_kegiatan === 'offline' || formData.metode_kegiatan === 'hybrid') && (
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lokasi Kegiatan</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input required type="text" placeholder="Gedung, Ruangan, Alamat..." value={formData.lokasi_kegiatan} onChange={(e) => setFormData({...formData, lokasi_kegiatan: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 font-medium" />
                      </div>
                    </div>
                  )}

                  {(formData.metode_kegiatan === 'online' || formData.metode_kegiatan === 'hybrid') && (
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Link Kegiatan (Digital)</label>
                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input required type="url" placeholder="Zoom, Google Meet, Teams Link..." value={formData.link_kegiatan} onChange={(e) => setFormData({...formData, link_kegiatan: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 font-medium" />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">PIC Kegiatan</label>
                    <input required type="text" value={formData.pic} onChange={(e) => setFormData({...formData, pic: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 font-medium" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Progress (%)</label>
                    <input required type="number" min="0" max="100" value={formData.progres} onChange={(e) => setFormData({...formData, progres: parseFloat(e.target.value) || 0})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 font-medium" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 md:col-span-2 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    {(formData.metode_kegiatan === 'online' || formData.metode_kegiatan === 'hybrid') && (
                      <>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Online</label>
                          <input type="number" value={formData.target_peserta_online} onChange={(e) => setFormData({...formData, target_peserta_online: parseInt(e.target.value) || 0})} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-indigo-600 font-medium text-sm" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Realisasi Online</label>
                          <input type="number" value={formData.realisasi_peserta_online} onChange={(e) => setFormData({...formData, realisasi_peserta_online: parseInt(e.target.value) || 0})} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-indigo-600 font-medium text-sm" />
                        </div>
                      </>
                    )}
                    {(formData.metode_kegiatan === 'offline' || formData.metode_kegiatan === 'hybrid') && (
                      <>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Offline</label>
                          <input type="number" value={formData.target_peserta_offline} onChange={(e) => setFormData({...formData, target_peserta_offline: parseInt(e.target.value) || 0})} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-indigo-600 font-medium text-sm" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Realisasi Offline</label>
                          <input type="number" value={formData.realisasi_peserta_offline} onChange={(e) => setFormData({...formData, realisasi_peserta_offline: parseInt(e.target.value) || 0})} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-indigo-600 font-medium text-sm" />
                        </div>
                      </>
                    )}
                    <div className="col-span-2 pt-2 border-t border-slate-200 flex justify-between items-center px-1">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Calculated Totals:</span>
                      <div className="flex gap-4">
                        <span className="text-xs font-bold text-slate-400">Target: <span className="text-slate-900">{totalTarget}</span></span>
                        <span className="text-xs font-bold text-slate-400">Realisasi: <span className="text-indigo-600">{totalRealisasi}</span></span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tanggal Mulai</label>
                    <input required type="date" value={formData.tanggal_mulai} onChange={(e) => setFormData({...formData, tanggal_mulai: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tanggal Selesai</label>
                    <input required type="date" value={formData.tanggal_selesai} onChange={(e) => setFormData({...formData, tanggal_selesai: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Jam Mulai</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input required type="time" value={formData.jam_mulai} onChange={(e) => setFormData({...formData, jam_mulai: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Jam Selesai</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input required type="time" value={formData.jam_selesai} onChange={(e) => setFormData({...formData, jam_selesai: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium" />
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {['draft', 'on_progress', 'done', 'delayed'].map(s => (
                        <button key={s} type="button" onClick={() => setFormData({...formData, status: s})} 
                          className={cn("py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all", 
                          formData.status === s ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-400 border-slate-200")}>
                          {s.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Output Kegiatan</label>
                    <textarea rows={2} value={formData.output_kegiatan} onChange={(e) => setFormData({...formData, output_kegiatan: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-600 font-medium" />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-6 py-3 bg-slate-100 font-bold rounded-xl">Cancel</button>
                  <button type="submit" className="flex-1 px-6 py-3 bg-slate-900 border border-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800">Save Kegiatan</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <DeleteConfirmation 
        id={deleteConfirmId} 
        onConfirm={handleDelete} 
        onCancel={() => setDeleteConfirmId(null)} 
      />
    </div>
  );
}

const DeleteConfirmation = ({ id, onConfirm, onCancel }: { id: number | null, onConfirm: () => void, onCancel: () => void }) => (
  <AnimatePresence>
    {id && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 text-center"
        >
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2">Are you sure?</h3>
          <p className="text-slate-500 text-sm mb-8">
            This will permanently delete this kegiatan. This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-100"
            >
              Delete
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);
