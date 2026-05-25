'use client';
import { useEffect, useState } from 'react';
import { eventsAPI } from '@/lib/api';
import { EventTypeBadge, StatusBadge } from '@/components/Badges';
import { format } from 'date-fns';
import toast, { Toaster } from 'react-hot-toast';

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsAPI.getAll({ limit: 50 }).then(res => { setEvents(res.data.data); setLoading(false); }).catch(() => { toast.error('Failed.'); setLoading(false); });
  }, []);

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div><h2 className="text-xl font-bold text-slate-100">My Events</h2><p className="text-slate-500 text-sm">Events assigned to you</p></div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Event</th><th>Type</th><th>Date</th><th>Venue</th><th>Registrations</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : events.map(ev => (
              <tr key={ev.event_id}>
                <td>
                  <p className="font-medium text-slate-200">{ev.event_name}</p>
                  <p className="text-xs text-slate-500">₹{ev.registration_fee} fee</p>
                </td>
                <td><EventTypeBadge type={ev.event_type} /></td>
                <td className="text-xs">{ev.event_date ? format(new Date(ev.event_date), 'dd MMM yyyy') : '—'}</td>
                <td className="text-sm">{ev.venue_name || '—'}</td>
                <td><span className="text-blue-400">{ev.registered_count}</span>/<span className="text-slate-500">{ev.capacity}</span></td>
                <td><StatusBadge status={ev.event_status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
