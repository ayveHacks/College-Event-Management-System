'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { eventsAPI, registrationsAPI } from '@/lib/api';
import { EventTypeBadge, StatusBadge } from '@/components/Badges';
import { format } from 'date-fns';
import { MdSearch, MdCalendarToday, MdPeople, MdLocationOn } from 'react-icons/md';
import Modal from '@/components/Modal';

export default function StudentEventsPage() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [registering, setRegistering] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await eventsAPI.getAll({ search, type: filterType, limit: 20 });
      setEvents(res.data.data); setTotal(res.data.total);
    } catch { toast.error('Failed to load events.'); }
    finally { setLoading(false); }
  }, [search, filterType]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleRegister = async () => {
    setRegistering(true);
    try {
      await registrationsAPI.register({ event_id: selected.event_id });
      toast.success('Registered successfully! Please make payment to confirm.');
      setSelected(null); fetchEvents();
    } catch (e) { toast.error(e.response?.data?.message || 'Registration failed.'); }
    finally { setRegistering(false); }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div><h2 className="text-xl font-bold text-slate-100">Browse Events</h2><p className="text-slate-500 text-sm">{total} events available</p></div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events..." className="input-field pl-9" />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="input-field w-40">
          <option value="">All Types</option>
          {['Technical','Cultural','Sports','Workshop','Seminar','Other'].map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? <p className="text-slate-500">Loading...</p>
        : events.map(ev => (
          <div key={ev.event_id} className="glass-card p-5 border border-slate-700 animate-fade-in flex flex-col">
            <div className="flex justify-between items-start mb-3">
              <EventTypeBadge type={ev.event_type} />
              <StatusBadge status={ev.event_status} />
            </div>
            <h3 className="font-bold text-slate-100 mb-1">{ev.event_name}</h3>
            <p className="text-slate-500 text-xs mb-3 flex-1 line-clamp-2">{ev.description || 'No description.'}</p>
            <div className="space-y-1.5 text-xs text-slate-400 mb-4">
              <p className="flex items-center gap-1.5"><MdCalendarToday className="text-blue-400" />{ev.event_date ? format(new Date(ev.event_date), 'dd MMM yyyy, hh:mm a') : '—'}</p>
              <p className="flex items-center gap-1.5"><MdLocationOn className="text-emerald-400" />{ev.venue_name || 'TBD'}</p>
              <p className="flex items-center gap-1.5"><MdPeople className="text-purple-400" />{ev.registered_count}/{ev.capacity} seats filled</p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-400 font-bold">{Number(ev.registration_fee) === 0 ? 'FREE' : `₹${ev.registration_fee}`}</span>
              <button
                onClick={() => setSelected(ev)}
                disabled={ev.event_status === 'Completed' || ev.event_status === 'Cancelled' || ev.registered_count >= ev.capacity}
                className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed text-xs py-1.5"
              >
                {ev.registered_count >= ev.capacity ? 'Full' : 'Register'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Registration Confirmation Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Confirm Registration">
        {selected && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <h4 className="font-bold text-slate-100 mb-1">{selected.event_name}</h4>
              <p className="text-slate-400 text-sm">{selected.event_type} • {selected.venue_name}</p>
              <p className="text-slate-400 text-sm mt-1">📅 {selected.event_date ? format(new Date(selected.event_date), 'dd MMM yyyy') : ''}</p>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Registration Fee:</span>
              <span className="font-bold text-emerald-400">{Number(selected.registration_fee) === 0 ? 'FREE' : `₹${selected.registration_fee}`}</span>
            </div>
            <p className="text-xs text-slate-500">After registering, you'll need to complete payment to confirm your slot.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleRegister} disabled={registering} className="btn-primary">{registering ? 'Registering...' : 'Confirm Registration'}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
