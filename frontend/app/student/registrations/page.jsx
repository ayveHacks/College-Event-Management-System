'use client';
import { useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { registrationsAPI, paymentsAPI } from '@/lib/api';
import { StatusBadge, EventTypeBadge } from '@/components/Badges';
import Modal from '@/components/Modal';
import { format } from 'date-fns';

const PAYMENT_MODES = ['UPI', 'Card', 'Cash', 'Net Banking'];

export default function StudentRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState(null);
  const [payForm, setPayForm] = useState({ payment_mode: 'UPI' });
  const [paying, setPaying] = useState(false);

  const fetchRegs = async () => {
    setLoading(true);
    try { const res = await registrationsAPI.getMine(); setRegistrations(res.data.data); }
    catch { toast.error('Failed to load registrations.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRegs(); }, []);

  const handlePay = async () => {
    setPaying(true);
    try {
      await paymentsAPI.pay({
        registration_id: payModal.registration_id,
        amount: payModal.registration_fee || 0,
        payment_mode: payForm.payment_mode,
        transaction_reference: `TXN${Date.now()}`
      });
      toast.success('Payment successful! Registration confirmed.');
      setPayModal(null); fetchRegs();
    } catch (e) { toast.error(e.response?.data?.message || 'Payment failed.'); }
    finally { setPaying(false); }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div><h2 className="text-xl font-bold text-slate-100">My Registrations</h2><p className="text-slate-500 text-sm">{registrations.length} registrations</p></div>

      <div className="space-y-4">
        {loading ? <p className="text-slate-500">Loading...</p>
        : registrations.length === 0 ? (
          <div className="glass-card p-10 text-center border border-slate-700">
            <p className="text-slate-400">No registrations yet.</p>
            <a href="/student/events" className="text-blue-400 text-sm mt-2 block hover:text-blue-300">Browse events →</a>
          </div>
        ) : registrations.map(r => (
          <div key={r.registration_id} className="glass-card p-5 border border-slate-700 animate-fade-in">
            <div className="flex flex-wrap gap-4 justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-slate-100">{r.event_name}</h3>
                  <EventTypeBadge type={r.event_type} />
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                  <span>📅 {r.event_date ? format(new Date(r.event_date), 'dd MMM yyyy') : '—'}</span>
                  <span>📍 {r.venue_name || 'TBD'}</span>
                  <span>Reg: {r.registration_date ? format(new Date(r.registration_date), 'dd MMM yyyy') : '—'}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <StatusBadge status={r.status} />
                {r.event_status && <StatusBadge status={r.event_status} />}
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-700 flex flex-wrap gap-4 items-center justify-between">
              <div className="flex gap-4">
                <div>
                  <p className="text-xs text-slate-500">Payment</p>
                  {r.payment_status ? <StatusBadge status={r.payment_status} /> : <span className="text-xs text-slate-600">Not paid</span>}
                </div>
                {r.participation_status && (
                  <div>
                    <p className="text-xs text-slate-500">Participation</p>
                    <StatusBadge status={r.participation_status} />
                  </div>
                )}
                {r.result && <div>
                  <p className="text-xs text-slate-500">Result</p>
                  <p className="text-sm text-emerald-400 font-medium">{r.result}</p>
                </div>}
              </div>
              {!r.payment_status && r.status !== 'Cancelled' && (
                <button onClick={() => setPayModal({ ...r })} className="btn-success text-xs">
                  Pay ₹{r.registration_fee || 0}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Payment Modal */}
      <Modal isOpen={!!payModal} onClose={() => setPayModal(null)} title="Complete Payment">
        {payModal && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <p className="text-slate-300 font-medium">{payModal.event_name}</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">₹{payModal.registration_fee || 0}</p>
            </div>
            <div>
              <label className="label">Payment Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_MODES.map(mode => (
                  <button key={mode} type="button" onClick={() => setPayForm({ payment_mode: mode })}
                    className={`py-2.5 rounded-lg border text-sm font-medium transition-all ${payForm.payment_mode === mode ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>
                    {mode}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setPayModal(null)} className="btn-secondary">Cancel</button>
              <button onClick={handlePay} disabled={paying} className="btn-success">{paying ? 'Processing...' : 'Pay Now'}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
