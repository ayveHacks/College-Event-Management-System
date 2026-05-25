'use client';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { paymentsAPI } from '@/lib/api';
import { StatusBadge } from '@/components/Badges';
import { format } from 'date-fns';

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentsAPI.getMine().then(res => { setPayments(res.data.data); setLoading(false); }).catch(() => { toast.error('Failed.'); setLoading(false); });
  }, []);

  const total = payments.reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="flex justify-between items-center">
        <div><h2 className="text-xl font-bold text-slate-100">Payment History</h2></div>
        <div className="glass-card px-5 py-3 border border-emerald-700">
          <p className="text-xs text-slate-400">Total Spent</p>
          <p className="text-lg font-bold text-emerald-400">₹{total.toLocaleString()}</p>
        </div>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Event</th><th>Amount</th><th>Mode</th><th>Transaction ID</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : payments.length === 0 ? <tr><td colSpan={7} className="text-center py-8 text-slate-500">No payments yet.</td></tr>
            : payments.map(p => (
              <tr key={p.payment_id}>
                <td className="text-slate-500">{p.payment_id}</td>
                <td className="font-medium text-slate-200">{p.event_name}</td>
                <td className="font-bold text-emerald-400">₹{Number(p.amount).toLocaleString()}</td>
                <td><span className="badge bg-slate-700 text-slate-300">{p.payment_mode}</span></td>
                <td className="font-mono text-xs text-slate-500">{p.transaction_reference}</td>
                <td className="text-xs">{format(new Date(p.payment_date), 'dd MMM yyyy')}</td>
                <td><StatusBadge status={p.payment_status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
