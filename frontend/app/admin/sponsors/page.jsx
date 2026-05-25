'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { StatusBadge } from '@/components/Badges';
import { sponsorsAPI } from '@/lib/api';

export default function AdminSponsorsPage() {
  const [sponsors, setSponsors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSponsors = useCallback(async () => {
    setLoading(true);
    try { const res = await sponsorsAPI.getAll(); setSponsors(res.data.data); }
    catch { toast.error('Failed to load sponsors.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchSponsors(); }, [fetchSponsors]);

  const updateStatus = async (id, status) => {
    try {
      await sponsorsAPI.updateStatus(id, { sponsorship_status: status });
      toast.success(`Sponsor ${status}!`);
      fetchSponsors();
    } catch { toast.error('Failed to update.'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this sponsor?')) return;
    try { await sponsorsAPI.delete(id); toast.success('Deleted.'); fetchSponsors(); }
    catch { toast.error('Failed.'); }
  };

  const totalConfirmed = sponsors.filter(s => s.sponsorship_status === 'Confirmed').reduce((sum, s) => sum + Number(s.sponsorship_amount || 0), 0);

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-slate-100">Sponsors</h2><p className="text-slate-500 text-sm">{sponsors.length} sponsors</p></div>
        <div className="glass-card px-5 py-3 border border-teal-700">
          <p className="text-xs text-slate-400">Confirmed Sponsorship</p>
          <p className="text-xl font-bold text-teal-400">₹{totalConfirmed.toLocaleString()}</p>
        </div>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Company</th><th>Event</th><th>Type</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : sponsors.map(s => (
              <tr key={s.sponsor_id}>
                <td className="text-slate-500">{s.sponsor_id}</td>
                <td className="font-semibold text-slate-200">{s.company_name}</td>
                <td>{s.event_name || '—'}</td>
                <td>{s.sponsorship_type}</td>
                <td className="font-semibold text-teal-400">₹{Number(s.sponsorship_amount || 0).toLocaleString()}</td>
                <td><StatusBadge status={s.sponsorship_status} /></td>
                <td>
                  <div className="flex gap-2 flex-wrap">
                    {(s.sponsorship_status === 'Requested' || s.sponsorship_status === 'Pending') && (
                      <>
                        <button onClick={() => updateStatus(s.sponsor_id, 'Confirmed')} className="px-2 py-1 text-xs bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg">Confirm</button>
                        <button onClick={() => updateStatus(s.sponsor_id, 'Rejected')} className="px-2 py-1 text-xs bg-red-700 hover:bg-red-600 text-white rounded-lg">Reject</button>
                      </>
                    )}
                    <button onClick={() => handleDelete(s.sponsor_id)} className="px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
