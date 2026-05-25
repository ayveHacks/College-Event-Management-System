'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { StatusBadge } from '@/components/Badges';
import { paymentsAPI } from '@/lib/api';
import { format } from 'date-fns';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try { const res = await paymentsAPI.getAll({ limit: 20 }); setPayments(res.data.data); setTotal(res.data.total); }
    catch { toast.error('Failed to load payments.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const totalRevenue = payments.filter(p => p.payment_status === 'Success').reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-slate-100">Payments</h2><p className="text-slate-500 text-sm">{total} payment records</p></div>
        <div className="glass-card px-5 py-3 border border-emerald-700">
          <p className="text-xs text-slate-400">Total Revenue</p>
          <p className="text-xl font-bold text-emerald-400">₹{totalRevenue.toLocaleString()}</p>
        </div>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Student</th><th>Event</th><th>Amount</th><th>Mode</th><th>Transaction</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={8} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : payments.map(p => (
              <tr key={p.payment_id}>
                <td className="text-slate-500">{p.payment_id}</td>
                <td className="font-medium text-slate-200">{p.student_name}</td>
                <td>{p.event_name}</td>
                <td className="font-semibold text-emerald-400">₹{Number(p.amount).toLocaleString()}</td>
                <td><span className="badge bg-slate-700 text-slate-300">{p.payment_mode}</span></td>
                <td className="font-mono text-xs text-slate-500">{p.transaction_reference}</td>
                <td className="text-xs">{format(new Date(p.payment_date), 'dd MMM yyyy, HH:mm')}</td>
                <td><StatusBadge status={p.payment_status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
