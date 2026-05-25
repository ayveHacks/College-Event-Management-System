'use client';
import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import CalendarWidget from '@/components/CalendarWidget';
import { eventsAPI } from '@/lib/api';
import {
  MdPeople, MdEvent, MdAssignment, MdPayment,
  MdPendingActions, MdBusinessCenter, MdCalendarToday, MdCheckCircle
} from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import toast, { Toaster } from 'react-hot-toast';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, eventsRes] = await Promise.all([
          eventsAPI.getAdminStats(),
          eventsAPI.getAll({ limit: 5, page: 1 }),
        ]);
        setStats(statsRes.data.data);
        setEvents(eventsRes.data.data);
      } catch (e) {
        toast.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pieData = stats ? [
    { name: 'Upcoming', value: stats.upcomingEvents || 0 },
    { name: 'Completed', value: stats.completedEvents || 0 },
  ] : [];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      <div>
        <h2 className="text-xl font-bold text-slate-100 mb-1">Dashboard Overview</h2>
        <p className="text-slate-500 text-sm">College Event Management System — Admin Control Panel</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students"      value={stats?.totalStudents}      icon={MdPeople}          color="blue"   />
        <StatCard title="Total Events"        value={stats?.totalEvents}        icon={MdEvent}           color="purple" />
        <StatCard title="Total Registrations" value={stats?.totalRegistrations} icon={MdAssignment}      color="green"  />
        <StatCard title="Revenue Collected"   value={`₹${Number(stats?.revenue || 0).toLocaleString()}`} icon={MdPayment} color="orange" />
        <StatCard title="Pending Payments"    value={stats?.pendingPayments}    icon={MdPendingActions}   color="red"    />
        <StatCard title="Sponsors Added"      value={stats?.totalSponsors}      icon={MdBusinessCenter}  color="teal"   />
        <StatCard title="Upcoming Events"     value={stats?.upcomingEvents}     icon={MdCalendarToday}   color="blue"   />
        <StatCard title="Completed Events"    value={stats?.completedEvents}    icon={MdCheckCircle}     color="green"  />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event Status Chart */}
        <div className="glass-card p-5 border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Event Status Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Events Table */}
        <div className="lg:col-span-2 glass-card p-5 border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Recent Events</h3>
          <div className="space-y-3">
            {events.map(ev => (
              <div key={ev.event_id} className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-slate-200 font-medium text-sm truncate">{ev.event_name}</p>
                  <p className="text-slate-500 text-xs">{ev.venue_name || 'No venue'} • {ev.registered_count} registered</p>
                </div>
                <div className="flex-shrink-0">
                  <span className={`badge text-xs ${
                    ev.event_status === 'Upcoming' ? 'status-upcoming' :
                    ev.event_status === 'Completed' ? 'status-completed' :
                    ev.event_status === 'Ongoing' ? 'status-ongoing' : 'status-cancelled'
                  }`}>{ev.event_status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card p-5 border border-slate-700">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: '/admin/events', label: 'Create Event', color: 'from-blue-600 to-blue-700' },
            { href: '/admin/students', label: 'View Students', color: 'from-purple-600 to-purple-700' },
            { href: '/admin/registrations', label: 'Approve Registrations', color: 'from-emerald-600 to-emerald-700' },
            { href: '/admin/reports', label: 'View Reports', color: 'from-orange-600 to-orange-700' },
          ].map(a => (
            <a key={a.href} href={a.href}
              className={`bg-gradient-to-r ${a.color} text-white text-sm font-medium text-center py-3 px-4 rounded-xl hover:opacity-90 transition-opacity`}>
              {a.label}
            </a>
          ))}
        </div>
      </div>
      {/* Live Calendar */}
      <CalendarWidget role="Admin" />
    </div>
  );
}
