'use client';
import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import CalendarWidget from '@/components/CalendarWidget';
import { organizersAPI, eventsAPI } from '@/lib/api';
import { MdEvent, MdPeople, MdBusinessCenter, MdEmojiPeople } from 'react-icons/md';
import { EventTypeBadge, StatusBadge } from '@/components/Badges';
import { format } from 'date-fns';
import toast, { Toaster } from 'react-hot-toast';

export default function OrganizerDashboard() {
  const [stats, setStats] = useState(null);
  const [myEvents, setMyEvents] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    Promise.all([organizersAPI.getStats(), eventsAPI.getAll({ limit: 5 })])
      .then(([statsRes, evRes]) => {
        setStats(statsRes.data.data);
        // Filter to only organizer's events will be done server-side in real flow
        setMyEvents(evRes.data.data.slice(0, 4));
      })
      .catch(() => toast.error('Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div>
        <h2 className="text-xl font-bold text-slate-100">Welcome, {user?.name}! 🎯</h2>
        <p className="text-slate-500 text-sm">Organizer Dashboard</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Events"          value={stats?.myEvents}            icon={MdEvent}           color="orange" />
        <StatCard title="Total Registrations" value={stats?.totalRegistrations} icon={MdPeople}          color="blue"   />
        <StatCard title="Pending Sponsors"   value={stats?.pendingSponsors}     icon={MdBusinessCenter}  color="red"    />
        <StatCard title="Participants"       value={stats?.totalParticipants}   icon={MdEmojiPeople}     color="green"  />
      </div>

      <div className="glass-card p-5 border border-slate-700">
        <div className="flex justify-between mb-4">
          <h3 className="font-semibold text-slate-200">Recent Events</h3>
          <a href="/organizer/events" className="text-orange-400 text-xs hover:text-orange-300">View all →</a>
        </div>
        <div className="space-y-3">
          {myEvents.map(ev => (
            <div key={ev.event_id} className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-xl">
              <div className="flex-1">
                <p className="font-medium text-slate-200 text-sm">{ev.event_name}</p>
                <p className="text-slate-500 text-xs">{ev.venue_name} • {ev.registered_count} registered</p>
              </div>
              <div className="flex gap-2">
                <EventTypeBadge type={ev.event_type} />
                <StatusBadge status={ev.event_status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { href: '/organizer/participants', label: 'Mark Attendance', icon: '👥', color: 'from-orange-600 to-red-600', desc: 'Update participation records' },
          { href: '/organizer/sponsors', label: 'Manage Sponsors', icon: '🏢', color: 'from-teal-600 to-emerald-600', desc: 'Add sponsor requests' },
          { href: '/organizer/venues', label: 'Browse Venues', icon: '📍', color: 'from-blue-600 to-purple-600', desc: 'View available venues' },
        ].map(a => (
          <a key={a.href} href={a.href} className={`glass-card p-5 border border-slate-700 hover:border-slate-500 transition-all group`}>
            <div className={`text-3xl mb-2`}>{a.icon}</div>
            <p className="font-semibold text-slate-100 text-sm">{a.label}</p>
            <p className="text-slate-500 text-xs mt-0.5">{a.desc}</p>
          </a>
        ))}
      </div>
      {/* Live Calendar */}
      <CalendarWidget role="Organizer" />
    </div>
  );
}
