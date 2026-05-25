'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { sponsorsAPI, eventsAPI } from '@/lib/api';
import { StatusBadge } from '@/components/Badges';
import Modal from '@/components/Modal';
import { MdAdd } from 'react-icons/md';

export default function OrganizerSponsorsPage() {
  const [sponsors, setSponsors] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ company_name: '', sponsorship_type: '', sponsorship_amount: '', event_id: '' });
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, eRes] = await Promise.all([sponsorsAPI.getAll(), eventsAPI.getAll({ limit: 50 })]);
      setSponsors(sRes.data.data); setEvents(eRes.data.data);
    } catch { toast.error('Failed to load.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleAdd = async () => {
    if (!form.company_name || !form.event_id) { toast.error('Company name and event are required.'); return; }
    setSaving(true);
    try {
      await sponsorsAPI.add(form);
      toast.success('Sponsor request submitted for admin approval!');
      setModal(false); setForm({ company_name: '', sponsorship_type: '', sponsorship_amount: '', event_id: '' });
      fetchAll();
    } catch { toast.error('Failed to add sponsor.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="flex justify-between items-center">
        <div><h2 className="text-xl font-bold text-slate-100">Sponsors</h2><p className="text-slate-500 text-sm">Manage event sponsorships</p></div>
        <button onClick={() => setModal(true)} className="btn-primary"><MdAdd />Add Sponsor</button>
      </div>
      <div className="p-4 bg-amber-900/20 border border-amber-700/50 rounded-xl text-sm text-amber-300">
        ⚠️ Sponsor requests need Admin approval before they are Confirmed.
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Company</th><th>Event</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={5} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : sponsors.map(s => (
              <tr key={s.sponsor_id}>
                <td className="font-semibold text-slate-200">{s.company_name}</td>
                <td>{s.event_name || '—'}</td>
                <td>{s.sponsorship_type || '—'}</td>
                <td className="text-teal-400">₹{Number(s.sponsorship_amount || 0).toLocaleString()}</td>
                <td><StatusBadge status={s.sponsorship_status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add Sponsor Request">
        <div className="space-y-4">
          <div><label className="label">Company Name *</label><input value={form.company_name} onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))} className="input-field" placeholder="e.g. Infosys" /></div>
          <div><label className="label">Sponsorship Type</label><input value={form.sponsorship_type} onChange={e => setForm(f => ({ ...f, sponsorship_type: e.target.value }))} className="input-field" placeholder="e.g. Title Sponsor, Tech Partner" /></div>
          <div><label className="label">Amount (₹)</label><input type="number" value={form.sponsorship_amount} onChange={e => setForm(f => ({ ...f, sponsorship_amount: e.target.value }))} className="input-field" /></div>
          <div>
            <label className="label">Event *</label>
            <select value={form.event_id} onChange={e => setForm(f => ({ ...f, event_id: e.target.value }))} className="input-field">
              <option value="">Select Event</option>
              {events.map(ev => <option key={ev.event_id} value={ev.event_id}>{ev.event_name}</option>)}
            </select>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleAdd} disabled={saving} className="btn-primary">{saving ? 'Submitting...' : 'Submit Request'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
