import React, { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import api from '../lib/api.ts';
import { 
  Loader2, 
  Calendar as CalendarIcon, 
  Info, 
  Monitor, 
  Building2, 
  Layers, 
  MapPin, 
  Link as LinkIcon, 
  Clock, 
  Users 
} from 'lucide-react';
import { cn } from '../lib/utils.ts';
import { motion } from 'motion/react';

export default function Calendar() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  useEffect(() => {
    const fetchKegiatan = async () => {
      try {
        const { data } = await api.get('/kegiatan');
        const formattedEvents = data.map((k: any) => {
          let bgColor = '#6366f1'; // Default indigo
          if (k.status === 'done') bgColor = '#10b981'; // emerald
          if (k.status === 'on_progress') bgColor = '#f59e0b'; // amber
          if (k.status === 'delayed') bgColor = '#ef4444'; // red
          if (k.status === 'draft') bgColor = '#94a3b8'; // slate

          // Robust date parsing to get YYYY-MM-DD
          const getLocalDateString = (dateInput: any) => {
            if (!dateInput) return null;
            // If it's a string, try to take the first 10 characters (YYYY-MM-DD)
            if (typeof dateInput === 'string') {
              const isoMatch = dateInput.match(/^\d{4}-\d{2}-\d{2}/);
              if (isoMatch) return isoMatch[0];
            }
            try {
              const d = new Date(dateInput);
              if (isNaN(d.getTime())) return null;
              const year = d.getFullYear();
              const month = String(d.getMonth() + 1).padStart(2, '0');
              const day = String(d.getDate()).padStart(2, '0');
              return `${year}-${month}-${day}`;
            } catch {
              return null;
            }
          };

          const startDate = getLocalDateString(k.tanggal_mulai);
          const endDate = getLocalDateString(k.tanggal_selesai);
          
          if (!startDate) return null;

          const ensureTwoDigits = (timeStr: any) => {
            if (!timeStr) return "00:00";
            const s = String(timeStr);
            if (s.includes(':')) {
              const parts = s.split(':');
              return `${parts[0].padStart(2, '0')}:${(parts[1] || '00').padStart(2, '0')}`;
            }
            return s.padStart(2, '0') + ":00";
          };

          const start = `${startDate}T${ensureTwoDigits(k.jam_mulai || '09:00')}:00`;
          const end = `${endDate || startDate}T${ensureTwoDigits(k.jam_selesai || '17:00')}:00`;

          return {
            id: k.id,
            title: k.nama_kegiatan,
            start,
            end,
            allDay: false,
            backgroundColor: bgColor,
            borderColor: bgColor,
            textColor: '#ffffff',
            extendedProps: { ...k }
          };
        }).filter(Boolean);
        setEvents(formattedEvents);
      } catch (error) {
        console.error('Error fetching calendar data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchKegiatan();
  }, []);

  const handleEventClick = (info: any) => {
    setSelectedEvent(info.event.extendedProps);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-indigo-600 animate-spin" /></div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-3">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <FullCalendar
            key={events.length}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek'
            }}
            events={events}
            eventContent={(eventInfo) => (
              <div className="p-1 w-full overflow-hidden text-white drop-shadow-sm">
                <div className="flex items-center gap-1 text-[8px] font-bold opacity-90 mb-0.5">
                  <Clock className="w-2 h-2" />
                  {eventInfo.event.extendedProps.jam_mulai}
                </div>
                <div className="text-[10px] font-black leading-tight truncate">
                  {eventInfo.event.title}
                </div>
                <div className="flex items-center gap-1 mt-0.5 opacity-90">
                  {eventInfo.event.extendedProps.metode_kegiatan === 'online' && <Monitor className="w-2.5 h-2.5" />}
                  {eventInfo.event.extendedProps.metode_kegiatan === 'offline' && <Building2 className="w-2.5 h-2.5" />}
                  {eventInfo.event.extendedProps.metode_kegiatan === 'hybrid' && <Layers className="w-2.5 h-2.5" />}
                  <span className="text-[8px] font-bold uppercase">{eventInfo.event.extendedProps.metode_kegiatan}</span>
                </div>
              </div>
            )}
            eventClick={handleEventClick}
            height="auto"
            themeSystem="standard"
            eventClassNames="cursor-pointer font-semibold rounded-lg border-none shadow-sm hover:translate-y-[-1px] transition-transform"
          />
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-slate-900 rounded-3xl p-6 text-white overflow-hidden relative min-h-[300px]">
          <CalendarIcon className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10" />
          <h3 className="text-lg font-bold tracking-tight mb-6 flex items-center gap-2 relative z-10">
            <Info className="w-5 h-5 text-indigo-400" />
            Kegiatan Details
          </h3>
          
          {selectedEvent ? (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              key={selectedEvent.id}
              className="space-y-5 relative z-10"
            >
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 text-left">Kegiatan</p>
                <p className="font-bold text-lg leading-tight text-left">{selectedEvent.nama_kegiatan}</p>
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-1 text-left">{selectedEvent.nama_mitra || 'No Mitra'}</p>
              </div>
              <div className="flex gap-2">
                <span className={cn(
                  "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/5 border border-white/10",
                  selectedEvent.status === 'done' ? "text-emerald-400" : 
                  selectedEvent.status === 'on_progress' ? "text-amber-400" :
                  selectedEvent.status === 'delayed' ? "text-red-400" : "text-slate-400"
                )}>
                  {selectedEvent.status.replace('_', ' ')}
                </span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                  {selectedEvent.metode_kegiatan === 'online' && <Monitor className="w-3 h-3" />}
                  {selectedEvent.metode_kegiatan === 'offline' && <Building2 className="w-3 h-3" />}
                  {selectedEvent.metode_kegiatan === 'hybrid' && <Layers className="w-3 h-3" />}
                  {selectedEvent.metode_kegiatan}
                </span>
              </div>
              
              <div className="space-y-3 pt-2 text-left">
                {selectedEvent.lokasi_kegiatan && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5" />
                    <p className="text-xs text-slate-300">{selectedEvent.lokasi_kegiatan}</p>
                  </div>
                )}
                {selectedEvent.link_kegiatan && (
                  <div className="flex items-start gap-2">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-500 mt-0.5" />
                    <a href={selectedEvent.link_kegiatan} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 hover:underline break-all">{selectedEvent.link_kegiatan}</a>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-500 mt-0.5" />
                  <p className="text-xs text-slate-300">{selectedEvent.jam_mulai} - {selectedEvent.jam_selesai} WIB</p>
                </div>
                <div className="flex items-start gap-2">
                  <Users className="w-3.5 h-3.5 text-slate-500 mt-0.5" />
                  <div className="text-xs text-slate-300">
                    <span className="font-bold">{selectedEvent.total_realisasi_peserta}</span> / {selectedEvent.total_target_peserta} Peserta
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">PIC</p>
                  <p className="text-sm font-medium text-slate-300">{selectedEvent.pic}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Progress</p>
                  <p className="text-sm font-bold text-indigo-400">{selectedEvent.progres}%</p>
                </div>
              </div>
              <div className="pt-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Output</p>
                <p className="text-xs text-slate-400 italic line-clamp-4">{selectedEvent.output_kegiatan || 'No data recorded'}</p>
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 opacity-30 relative z-10">
              <CalendarIcon className="w-12 h-12 mb-3" />
              <p className="text-xs font-semibold text-center px-4">Select an event to view details</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 pb-2">Legend</h4>
          <div className="space-y-3">
            {[
              { label: 'Done', color: 'bg-emerald-500' },
              { label: 'On Progress', color: 'bg-amber-500' },
              { label: 'Delayed', color: 'bg-red-500' },
              { label: 'Draft', color: 'bg-slate-400' }
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3">
                <div className={cn("w-2.5 h-2.5 rounded-full", item.color)} />
                <span className="text-xs font-bold text-slate-600">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
