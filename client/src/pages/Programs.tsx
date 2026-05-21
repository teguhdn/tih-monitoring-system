import React, { useEffect, useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  Filter,
  X,
  Loader2,
  AlertCircle
} from 'lucide-react';
import api from '../lib/api.ts';
import { useAuthStore } from '../store/useAuthStore.ts';
import { toast } from 'sonner';
import { cn } from '../lib/utils.ts';
import { motion, AnimatePresence } from 'motion/react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getFilteredRowModel,
} from '@tanstack/react-table';

export default function Programs() {
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [editingProgram, setEditingProgram] = useState<any>(null);
  const [globalFilter, setGlobalFilter] = useState('');
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const [formData, setFormData] = useState({
    nama_program: '',
    jenis_program: 'regular',
    tahun: new Date().getFullYear(),
    pic: '',
    status: 'active'
  });

  const fetchPrograms = async () => {
    try {
      const { data } = await api.get('/programs');
      setPrograms(data);
    } catch (error) {
      toast.error('Failed to load programs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProgram) {
        await api.put(`/programs/${editingProgram.id}`, formData);
        toast.success('Program updated successfully');
      } else {
        await api.post('/programs', formData);
        toast.success('Program created successfully');
      }
      setIsModalOpen(false);
      setEditingProgram(null);
      setFormData({ nama_program: '', jenis_program: 'regular', tahun: new Date().getFullYear(), pic: '', status: 'active' });
      fetchPrograms();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await api.delete(`/programs/${deleteConfirmId}`);
      toast.success('Program deleted');
      setDeleteConfirmId(null);
      fetchPrograms();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete program';
      toast.error(message);
    }
  };

  const openEditModal = (program: any) => {
    setEditingProgram(program);
    setFormData({
      nama_program: program.nama_program,
      jenis_program: program.jenis_program,
      tahun: program.tahun,
      pic: program.pic,
      status: program.status
    });
    setIsModalOpen(true);
  };

  const canEdit = user?.role === 'admin' || user?.role === 'pengelola';

  const columns = useMemo(() => [
    {
      accessorKey: 'nama_program',
      header: 'Nama Program',
      cell: (info: any) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800">{info.getValue()}</span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{info.row.original.jenis_program}</span>
        </div>
      )
    },
    {
      accessorKey: 'tahun',
      header: 'Tahun',
    },
    {
      accessorKey: 'pic',
      header: 'PIC',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info: any) => (
        <span className={cn(
          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
          info.getValue() === 'active' ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-100 text-slate-600 border border-slate-200"
        )}>
          {info.getValue()}
        </span>
      )
    },
    {
      accessorKey: '_count.kegiatan',
      header: 'Kegiatan',
      cell: (info: any) => (
        <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-600">
          {info.getValue()} items
        </span>
      )
    },
    {
      id: 'actions',
      header: '',
      cell: (info: any) => canEdit && (
        <div className="flex items-center justify-end gap-2">
          <button 
            onClick={() => openEditModal(info.row.original)}
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setDeleteConfirmId(info.row.original.id)}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ], [canEdit]);

  const table = useReactTable({
    data: programs,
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
            placeholder="Search programs..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 transition-all font-medium text-sm"
          />
        </div>
        {canEdit && (
          <button 
            onClick={() => {
              setEditingProgram(null);
              setFormData({ nama_program: '', jenis_program: 'regular', tahun: new Date().getFullYear(), pic: '', status: 'active' });
              setIsModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-100"
          >
            <Plus className="w-5 h-5" />
            Add Program
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id} className="bg-slate-50/50 border-b border-slate-100">
                  {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={100} className="px-6 py-10 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
                  </td>
                </tr>
              ) : table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={100} className="px-6 py-10 text-center text-slate-400 font-medium">
                    No programs found.
                  </td>
                </tr>
              ) : table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-indigo-50/30 transition-colors group">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 text-sm font-medium text-slate-600">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Showing {table.getPaginationRowModel().rows.length} of {programs.length} programs
          </span>
          <div className="flex gap-2">
            <button 
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
              className="p-2 text-slate-400 hover:text-indigo-600 disabled:opacity-30"
            >
              Prev
            </button>
            <button 
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
              className="p-2 text-slate-400 hover:text-indigo-600 disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Modal CRUD */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  {editingProgram ? 'Edit Program' : 'Add New Program'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-colors shadow-sm"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Program</label>
                    <input 
                      required
                      type="text"
                      value={formData.nama_program}
                      onChange={(e) => setFormData({...formData, nama_program: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all font-medium"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Jenis Program</label>
                      <select 
                        value={formData.jenis_program}
                        onChange={(e) => setFormData({...formData, jenis_program: e.target.value})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all font-medium"
                      >
                        <option value="regular">Regular</option>
                        <option value="case">Case-based</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tahun</label>
                      <input 
                        required
                        type="number"
                        value={formData.tahun}
                        onChange={(e) => setFormData({...formData, tahun: parseInt(e.target.value) || new Date().getFullYear()})}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">PIC Program</label>
                    <input 
                      required
                      type="text"
                      value={formData.pic}
                      onChange={(e) => setFormData({...formData, pic: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                    <div className="flex gap-4">
                      {['active', 'finished'].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setFormData({...formData, status: s})}
                          className={cn(
                            "flex-1 py-3 rounded-xl font-bold transition-all border",
                            formData.status === s 
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100" 
                              : "bg-white text-slate-400 border-slate-200 hover:border-indigo-200"
                          )}
                        >
                          {s.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3 bg-slate-900 hover:bg-indigo-600 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-indigo-100"
                  >
                    {editingProgram ? 'Save Changes' : 'Create Program'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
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
                This will permanently delete the program and all related activities. This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-100"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
