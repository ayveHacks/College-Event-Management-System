'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { registrationsAPI, participantsAPI } from '@/lib/api';
import { StatusBadge } from '@/components/Badges';
import Modal from '@/components/Modal';

export default function OrganizerParticipantsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ participation_status: 'Participated', result: '', certificate_issued: false });
  const [saving, setSaving] = useState(false);

  const fetchRegs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await registrationsAPI.getOrganizerRegs();
      setRegistrations(res.data.data);
    } catch { toast.error('Failed to load participants.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRegs(); }, [fetchRegs]);

  const openUpdate = (r) => {
    setForm({
      participation_status: r.participation_status || 'Participated',
      result: r.result || '',
      certificate_issued: r.certificate_issued || false
    });
    setModal(r);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.participant_id) {
        await participantsAPI.update(modal.participant_id, form);
      } else {
        // Create participant record first, then update
        const res = await participantsAPI.create({ registration_id: modal.registration_id });
        await participantsAPI.update(res.data.participant_id, form);
      }
      toast.success('Participant updated!');
      setModal(null); fetchRegs();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save.'); }
    finally { setSaving(false); }
  };

  const confirmed = registrations.filter(r => r.status === 'Confirmed');

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div><h2 className="text-xl font-bold text-slate-100">Participants</h2><p className="text-slate-500 text-sm">Mark attendance, results & certificates</p></div>

      <div className="table-wrapper">
        <table>
          <thead><tr><th>Student</th><th>Event</th><th>Reg. Status</th><th>Attendance</th><th>Result</th><th>Certificate</th><th>Action</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : confirmed.length === 0 ? <tr><td colSpan={7} className="text-center py-8 text-slate-500">No confirmed registrations.</td></tr>
            : confirmed.map(r => (
              <tr key={r.registration_id}>
                <td>
                  <p className="font-medium text-slate-200">{r.student_name}</p>
                  <p className="text-xs text-slate-500">{r.department}</p>
                </td>
                <td className="text-sm">{r.event_name}</td>
                <td><StatusBadge status={r.status} /></td>
                <td>{r.participation_status ? <StatusBadge status={r.participation_status} /> : <span className="text-slate-600 text-xs">Not marked</span>}</td>
                <td className="text-sm">{r.result || <span className="text-slate-600">—</span>}</td>
                <td>{r.certificate_issued ? <span className="text-teal-400 text-sm">✅ Issued</span> : <span className="text-slate-600 text-sm">—</span>}</td>
                <td>
                  <button onClick={() => openUpdate(r)} className="btn-secondary text-xs py-1">Update</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title="Update Participant">
        {modal && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-800/50 rounded-lg">
              <p className="font-medium text-slate-200">{modal.student_name}</p>
              <p className="text-xs text-slate-500">{modal.event_name}</p>
            </div>
            <div>
              <label className="label">Attendance Status</label>
              <select value={form.participation_status} onChange={e => setForm(f => ({ ...f, participation_status: e.target.value }))} className="input-field">
                <option>Participated</option><option>Absent</option>
              </select>
            </div>
            <div>
              <label className="label">Result</label>
              <input value={form.result} onChange={e => setForm(f => ({ ...f, result: e.target.value }))} className="input-field" placeholder="e.g. 1st Prize, Participant" />
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="cert" checked={form.certificate_issued} onChange={e => setForm(f => ({ ...f, certificate_issued: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
              <label htmlFor="cert" className="text-sm text-slate-300">Certificate Issued</label>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setModal(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
