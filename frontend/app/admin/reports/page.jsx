'use client';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { reportsAPI } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { StatusBadge, EventTypeBadge } from '@/components/Badges';

const TABS = ['Events', 'Revenue', 'Participation', 'Students'];

export default function AdminReportsPage() {
  const [tab, setTab] = useState('Events');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async (t) => {
    setLoading(true); setData([]);
    try {
      let res;
      if (t === 'Events') res = await reportsAPI.events();
      else if (t === 'Revenue') res = await reportsAPI.revenue();
      else if (t === 'Participation') res = await reportsAPI.participation();
      else res = await reportsAPI.students();
      setData(res.data.data);
    } catch { toast.error('Failed to load report.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReport(tab); }, [tab]);

  const chartData = tab === 'Revenue'
    ? data.slice(0, 8).map(d => ({ name: d.event_name?.slice(0, 15), revenue: Number(d.total_revenue) }))
    : tab === 'Participation'
    ? data.slice(0, 8).map(d => ({ name: d.event_name?.slice(0, 15), registered: d.total_registered, participated: d.participated }))
    : [];

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div><h2 className="text-xl font-bold text-slate-100">Reports & Analytics</h2><p className="text-slate-500 text-sm">Comprehensive event management reports</p></div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{t} Report</button>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="glass-card p-5 border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">{tab} Chart</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              {tab === 'Revenue' && <Bar dataKey="revenue" fill="#3b82f6" radius={[4,4,0,0]} name="Revenue (₹)" />}
              {tab === 'Participation' && <>
                <Bar dataKey="registered" fill="#3b82f6" radius={[4,4,0,0]} name="Registered" />
                <Bar dataKey="participated" fill="#10b981" radius={[4,4,0,0]} name="Participated" />
              </>}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Table */}
      <div className="table-wrapper">
        <table>
          {loading ? (
            <tbody><tr><td className="text-center py-10 text-slate-500">Loading report...</td></tr></tbody>
          ) : tab === 'Events' ? (<>
            <thead><tr><th>Event</th><th>Type</th><th>Status</th><th>Registrations</th><th>Participated</th><th>Revenue</th><th>Sponsorship</th></tr></thead>
            <tbody>{data.map(d => (
              <tr key={d.event_id}>
                <td className="font-medium text-slate-200">{d.event_name}</td>
                <td><EventTypeBadge type={d.event_type} /></td>
                <td><StatusBadge status={d.event_status} /></td>
                <td>{d.total_registrations}</td>
                <td>{d.participated}</td>
                <td className="text-emerald-400 font-semibold">₹{Number(d.total_revenue).toLocaleString()}</td>
                <td className="text-teal-400">₹{Number(d.total_sponsorship).toLocaleString()}</td>
              </tr>
            ))}</tbody>
          </>) : tab === 'Revenue' ? (<>
            <thead><tr><th>Event</th><th>Type</th><th>Payments</th><th>Reg. Revenue</th><th>Sponsor Revenue</th><th>Total</th></tr></thead>
            <tbody>{data.map((d, i) => (
              <tr key={i}>
                <td className="font-medium text-slate-200">{d.event_name}</td>
                <td><EventTypeBadge type={d.event_type} /></td>
                <td>{d.total_payments}</td>
                <td>₹{Number(d.registration_revenue).toLocaleString()}</td>
                <td>₹{Number(d.sponsor_revenue).toLocaleString()}</td>
                <td className="font-bold text-emerald-400">₹{Number(d.total_revenue).toLocaleString()}</td>
              </tr>
            ))}</tbody>
          </>) : tab === 'Participation' ? (<>
            <thead><tr><th>Event</th><th>Capacity</th><th>Registered</th><th>Participated</th><th>Absent</th><th>Certificates</th><th>Rate</th></tr></thead>
            <tbody>{data.map((d, i) => (
              <tr key={i}>
                <td className="font-medium text-slate-200">{d.event_name}</td>
                <td>{d.capacity}</td>
                <td>{d.total_registered}</td>
                <td className="text-emerald-400">{d.participated}</td>
                <td className="text-red-400">{d.absent}</td>
                <td>{d.certificates_issued}</td>
                <td><span className="text-blue-400 font-medium">{d.participation_rate}%</span></td>
              </tr>
            ))}</tbody>
          </>) : (<>
            <thead><tr><th>Student</th><th>Department</th><th>Registrations</th><th>Events Attended</th><th>Certificates</th><th>Total Paid</th></tr></thead>
            <tbody>{data.map(d => (
              <tr key={d.student_id}>
                <td className="font-medium text-slate-200">{d.name}</td>
                <td>{d.department}</td>
                <td>{d.total_registrations}</td>
                <td className="text-emerald-400">{d.events_attended}</td>
                <td>{d.certificates}</td>
                <td className="text-orange-400">₹{Number(d.total_paid).toLocaleString()}</td>
              </tr>
            ))}</tbody>
          </>)}
        </table>
      </div>
    </div>
  );
}
