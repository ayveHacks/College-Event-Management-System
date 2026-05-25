'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { MdAdd, MdEdit, MdDelete } from 'react-icons/md';
import Modal from '@/components/Modal';
import { organizersAPI } from '@/lib/api';

const emptyForm = { organizer_name: '', email: '', password: '', role: 'Faculty', contact: '', department_association: '' };

export default function AdminOrganizersPage() {
  const [organizers, setOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, organizer: null });
  const [form, setForm] = useState(emptyForm);

  const fetchOrganizers = useCallback(async () => {
    setLoading(true);
    try { const res = await organizersAPI.getAll(); setOrganizers(res.data.data); }
    catch { toast.error('Failed to load organizers.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchOrganizers(); }, [fetchOrganizers]);

  const handleSave = async () => {
    try {
      if (modal.organizer) { await organizersAPI.update(modal.organizer.organizer_id, form); toast.success('Organizer updated!'); }
      else { await organizersAPI.create(form); toast.success('Organizer added!'); }
      setModal({ open: false, organizer: null }); setForm(emptyForm); fetchOrganizers();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save.'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this organizer?')) return;
    try { await organizersAPI.delete(id); toast.success('Deleted.'); fetchOrganizers(); }
    catch { toast.error('Failed to delete.'); }
  };

  const roleColors = { Faculty: 'bg-blue-900/50 text-blue-400', 'Student Coordinator': 'bg-purple-900/50 text-purple-400', External: 'bg-orange-900/50 text-orange-400', Other: 'bg-slate-700 text-slate-300' };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-slate-100">Organizers</h2><p className="text-slate-500 text-sm">{organizers.length} organizers</p></div>
        <button onClick={() => { setForm(emptyForm); setModal({ open: true, organizer: null }); }} className="btn-primary"><MdAdd />Add Organizer</button>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Contact</th><th>Department</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="text-center py-8 text-slate-500">Loading...</td></tr>
            : organizers.map(o => (
              <tr key={o.organizer_id}>
                <td className="font-medium text-slate-200">{o.organizer_name}</td>
                <td>{o.email}</td>
                <td><span className={`badge ${roleColors[o.role] || roleColors.Other}`}>{o.role}</span></td>
                <td>{o.contact}</td>
                <td>{o.department_association}</td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => { setForm({ organizer_name: o.organizer_name, email: o.email, role: o.role, contact: o.contact, department_association: o.department_association, password: '' }); setModal({ open: true, organizer: o }); }} className="p-1.5 text-blue-400 hover:bg-blue-900/30 rounded-lg"><MdEdit /></button>
                    <button onClick={() => handleDelete(o.organizer_id)} className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg"><MdDelete /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, organizer: null })} title={modal.organizer ? 'Edit Organizer' : 'Add New Organizer'}>
        <div className="space-y-4">
          <div><label className="label">Full Name *</label><input value={form.organizer_name} onChange={e => setForm(f => ({ ...f, organizer_name: e.target.value }))} className="input-field" /></div>
          <div><label className="label">Email *</label><input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input-field" /></div>
          {!modal.organizer && <div><label className="label">Password *</label><input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="input-field" placeholder="Min 8 characters" /></div>}
          <div><label className="label">Role</label><select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="input-field">{['Faculty','Student Coordinator','External','Other'].map(r => <option key={r}>{r}</option>)}</select></div>
          <div><label className="label">Contact</label><input value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} className="input-field" /></div>
          <div><label className="label">Department Association</label><input value={form.department_association} onChange={e => setForm(f => ({ ...f, department_association: e.target.value }))} className="input-field" /></div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setModal({ open: false, organizer: null })} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">{modal.organizer ? 'Update' : 'Add Organizer'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
