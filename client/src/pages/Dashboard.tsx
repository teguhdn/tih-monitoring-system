import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  BarChart3,
  ArrowUpRight,
  ClipboardList,
  Calendar,
  Monitor,
  Building2,
  Layers,
  HeartHandshake
} from 'lucide-react';
import api from '../lib/api.ts';
import { cn } from '../lib/utils.ts';
import { motion } from 'motion/react';

interface Stats {
  totalPrograms: number;
  totalKegiatan: number;
  activeKegiatan: number;
  finishedKegiatan: number;
  totalPeserta: number;
  programsThisMonth: number;
  avgProgress: number;
  completionRate: number;
  onlineKegiatan: number;
  offlineKegiatan: number;
  hybridKegiatan: number;
  mitraCollaboration: number;
  recentKegiatan: any[];
  upcomingKegiatan: any[];
}

const StatCard = ({ title, value, subtext, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-1"
  >
    <p className="text-slate-500 text-sm font-medium">{title}</p>
    <div className="flex items-end justify-between">
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      {subtext && <span className="text-emerald-500 text-xs font-semibold">{subtext}</span>}
    </div>
  </motion.div>
);

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/kegiatan/stats');
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><Clock className="w-8 h-8 text-indigo-500 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Program" 
          value={stats?.totalPrograms} 
          subtext={`+${stats?.programsThisMonth} This Month`}
          delay={0.1}
        />
        <StatCard 
          title="Kegiatan Aktif" 
          value={stats?.activeKegiatan} 
          subtext={`${stats?.avgProgress}% Avg Progress`}
          delay={0.2}
        />
        <StatCard 
          title="Selesai (Done)" 
          value={stats?.finishedKegiatan} 
          subtext="Total Tasks"
          delay={0.3}
        />
        <StatCard 
          title="Total Mitra" 
          value={stats?.mitraCollaboration} 
          subtext="Collaboration"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Monitor className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Online</p>
            <h4 className="text-xl font-black text-slate-900">{stats?.onlineKegiatan} <span className="text-xs text-slate-400 font-medium">Activities</span></h4>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Offline</p>
            <h4 className="text-xl font-black text-slate-900">{stats?.offlineKegiatan} <span className="text-xs text-slate-400 font-medium">Activities</span></h4>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Hybrid</p>
            <h4 className="text-xl font-black text-slate-900">{stats?.hybridKegiatan} <span className="text-xs text-slate-400 font-medium">Activities</span></h4>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Recent Program Activities</h2>
            <button className="text-indigo-600 text-sm font-semibold hover:underline">View All</button>
          </div>
          
          <div className="overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-50">
                  <th className="px-6 py-4 font-bold">Nama Kegiatan</th>
                  <th className="px-6 py-4 font-bold">PIC</th>
                  <th className="px-6 py-4 font-bold">Progress</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats?.recentKegiatan.map((item: any) => (
                  <tr key={item.id} className="text-sm hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-700">{item.nama_kegiatan}</td>
                    <td className="px-6 py-4 text-slate-500">{item.pic}</td>
                    <td className="px-6 py-4">
                      <div className="w-32 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          style={{ width: `${item.progres}%` }}
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            item.status === 'done' ? "bg-emerald-500" : "bg-indigo-500"
                          )}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-semibold",
                        item.status === 'done' ? "bg-emerald-100 text-emerald-700" : 
                        item.status === 'on_progress' ? "bg-amber-100 text-amber-700" :
                        item.status === 'delayed' ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"
                      )}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6 flex flex-col">
          {/* Weekly Notice / Upcoming Events */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2 bg-indigo-50/50">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <h2 className="font-bold text-slate-800 text-sm">Upcoming Notice</h2>
            </div>
            <div className="p-4 space-y-3">
              {(stats?.upcomingKegiatan?.length || 0) > 0 ? (
                stats?.upcomingKegiatan.map((item: any) => (
                  <div key={item.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-indigo-200 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-slate-800 text-xs line-clamp-1">{item.nama_kegiatan}</h4>
                      <span className="text-[9px] font-black text-indigo-600 uppercase bg-indigo-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {item.jam_mulai}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <Briefcase className="w-3 h-3" />
                        {item.program?.nama_program || 'Tanpa Program'}
                      </p>
                      <span className="text-[8px] font-bold text-slate-400 border border-slate-200 px-1 rounded uppercase">
                        {item.metode_kegiatan}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <Calendar className="w-3 h-3" />
                      {new Date(item.tanggal_mulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">No Events This Week</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center text-center">
            <h2 className="font-bold text-slate-800 mb-6 w-full text-left">Annual Progress</h2>
            <div className="relative w-32 h-32 rounded-full border-[10px] border-slate-100 flex items-center justify-center mb-4">
              <div 
                className="absolute w-32 h-32 rounded-full border-[10px] border-indigo-500 border-t-transparent border-l-transparent"
                style={{ 
                  transform: `rotate(${Math.min(360, (stats?.completionRate || 0) * 3.6 - 45)}deg)`,
                  clipPath: `polygon(50% 50%, -50% -50%, 150% -50%, 150% 150%, -50% 150%, -50% 50%)` 
                }}
              ></div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-slate-900">{stats?.completionRate}%</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Done Rate</span>
              </div>
            </div>
            <div className="w-full space-y-2 mt-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-500">Completed Projects</span>
                <span className="text-slate-900">{stats?.finishedKegiatan}</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full transition-all duration-1000" 
                  style={{ width: `${stats?.completionRate}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-indigo-900 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden flex-1">
            <BarChart3 className="absolute -right-8 -bottom-8 w-48 h-48 opacity-10" />
            <h2 className="font-bold text-indigo-100 mb-4 relative z-10">Quick Summary</h2>
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="text-sm text-indigo-200">Total Activities</span>
                <span className="font-bold">{stats?.totalKegiatan}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="text-sm text-indigo-200">Success Rate</span>
                <span className="font-bold">{stats?.completionRate}%</span>
              </div>
              <button 
                onClick={() => window.location.href = '/programs'}
                className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-3 rounded-xl transition-colors mt-4 shadow-lg shadow-black/20"
              >
                Explore All Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
