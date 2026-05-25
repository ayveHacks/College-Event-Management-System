'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { StatusBadge } from '@/components/Badges';
import { registrationsAPI } from '@/lib/api';
import { format } from 'date-fns';

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [total, setTotal] = useState(0);
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchRegs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await registrationsAPI.getAll({ status: filterStatus, page, limit: 10 });
      setRegistrations(res.data.data); setTotal(res.data.total);
    } catch { toast.error('Failed to load registrations.'); }
    finally { setLoading(false); }
  }, [filterStatus, page]);

  useEffect(() => { fetchRegs(); }, [fetchRegs]);

  const updateStatus = async (id, status) => {
    try {
      await registrationsAPI.updateStatus(id, { status });
      toast.success(`Registration ${status}!`);
      fetchRegs();
    } catch { toast.error('Failed to update status.'); }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="flex items-center gap-3 justify-between flex-wrap">
        <div><h2 className="text-xl font-bold text-slate-100">Registrations</h2><p className="text-slate-500 text-sm">{total} total registrations</p></div>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} className="input-field w-40">
          <option value="">All Status</option>
          {['Pending','Confirmed','Cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Student</th><th>Event</th><th>Date</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : registrations.map((r, i) => (
              <tr key={r.registration_id}>
                <td className="text-slate-500">{r.registration_id}</td>
                <td>
                  <p className="font-medium text-slate-200">{r.student_name}</p>
                  <p className="text-xs text-slate-500">{r.student_email}</p>
                </td>
                <td>
                  <p className="text-slate-200">{r.event_name}</p>
                  <p className="text-xs text-slate-500">{r.event_type}</p>
                </td>
                <td className="text-xs">{r.registration_date ? format(new Date(r.registration_date), 'dd MMM yyyy') : '—'}</td>
                <td>
                  {r.payment_status ? (
                    <div>
                      <StatusBadge status={r.payment_status} />
                      {r.paid_amount && <p className="text-xs text-slate-500 mt-1">₹{r.paid_amount}</p>}
                    </div>
                  ) : <span className="text-slate-600 text-xs">No payment</span>}
                </td>
                <td><StatusBadge status={r.status} /></td>
                <td>
                  {r.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(r.registration_id, 'Confirmed')} className="px-2 py-1 text-xs bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg">Confirm</button>
                      <button onClick={() => updateStatus(r.registration_id, 'Cancelled')} className="px-2 py-1 text-xs bg-red-700 hover:bg-red-600 text-white rounded-lg">Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
