'use client';
import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import CalendarWidget from '@/components/CalendarWidget';
import { studentsAPI, eventsAPI, registrationsAPI } from '@/lib/api';
import { MdAssignment, MdPayment, MdSchool, MdCardMembership, MdEvent } from 'react-icons/md';
import { EventTypeBadge, StatusBadge } from '@/components/Badges';
import { format } from 'date-fns';
import toast, { Toaster } from 'react-hot-toast';

export default function StudentDashboard() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    const fetchData = async () => {
      try {
        const [statsRes, evRes, regRes] = await Promise.all([
          studentsAPI.getStats(),
          eventsAPI.getAll({ status: 'Upcoming', limit: 3 }),
          registrationsAPI.getMine(),
        ]);
        setStats(statsRes.data.data);
        setEvents(evRes.data.data);
        setRegistrations(regRes.data.data.slice(0, 3));
      } catch (e) { toast.error('Failed to load dashboard.'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      <div>
        <h2 className="text-xl font-bold text-slate-100">Welcome back, {user?.name}! 👋</h2>
        <p className="text-slate-500 text-sm">{user?.department} • Year {user?.year || ''}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Registrations"   value={stats?.totalRegistrations}  icon={MdAssignment}    color="blue"   />
        <StatCard title="Confirmed"          value={stats?.confirmedRegistrations} icon={MdEvent}      color="green"  />
        <StatCard title="Total Paid"         value={`₹${Number(stats?.totalPayments || 0).toLocaleString()}`} icon={MdPayment} color="orange" />
        <StatCard title="Certificates"       value={stats?.certificatesIssued}  icon={MdCardMembership} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <div className="glass-card p-5 border border-slate-700">
          <div className="flex justify-between mb-4">
            <h3 className="font-semibold text-slate-200">Upcoming Events</h3>
            <a href="/student/events" className="text-blue-400 text-xs hover:text-blue-300">View all →</a>
          </div>
          <div className="space-y-3">
            {events.length === 0 ? <p className="text-slate-500 text-sm">No upcoming events.</p>
            : events.map(ev => (
              <div key={ev.event_id} className="p-3 bg-slate-800/50 rounded-xl">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-slate-200 text-sm">{ev.event_name}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{ev.venue_name} • ₹{ev.registration_fee}</p>
                  </div>
                  <EventTypeBadge type={ev.event_type} />
                </div>
                <p className="text-xs text-slate-600 mt-1">📅 {format(new Date(ev.event_date), 'dd MMM yyyy')}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Registrations */}
        <div className="glass-card p-5 border border-slate-700">
          <div className="flex justify-between mb-4">
            <h3 className="font-semibold text-slate-200">My Recent Registrations</h3>
            <a href="/student/registrations" className="text-blue-400 text-xs hover:text-blue-300">View all →</a>
          </div>
          <div className="space-y-3">
            {registrations.length === 0 ? <p className="text-slate-500 text-sm">No registrations yet.</p>
            : registrations.map(r => (
              <div key={r.registration_id} className="p-3 bg-slate-800/50 rounded-xl">
                <div className="flex justify-between items-start">
                  <p className="font-medium text-slate-200 text-sm">{r.event_name}</p>
                  <StatusBadge status={r.status} />
                </div>
                <div className="flex gap-3 mt-1">
                  {r.payment_status && <StatusBadge status={r.payment_status} />}
                  {r.participation_status && <StatusBadge status={r.participation_status} />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Calendar */}
      <CalendarWidget role="Student" />
    </div>
  );
}
