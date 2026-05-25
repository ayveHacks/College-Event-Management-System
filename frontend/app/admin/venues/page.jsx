'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { MdAdd, MdEdit, MdDelete, MdLocationOn, MdPeople, MdCheckCircle } from 'react-icons/md';
import Modal from '@/components/Modal';
import { venuesAPI } from '@/lib/api';

const emptyForm = { venue_name: '', location: '', capacity: 100, has_projector: false };

export default function AdminVenuesPage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, venue: null });
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchVenues = useCallback(async () => {
    setLoading(true);
    try {
      const res = await venuesAPI.getAll();
      setVenues(res.data?.data || []);
    } catch (err) {
      console.error('Fetch venues error:', err);
      toast.error('Failed to load venues. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchVenues(); }, [fetchVenues]);

  const openCreate = () => { setForm(emptyForm); setModal({ open: true, venue: null }); };
  const openEdit = (v) => {
    setForm({
      venue_name: v.venue_name || '',
      location: v.location || '',
      capacity: v.capacity || 100,
      has_projector: !!v.has_projector,
    });
    setModal({ open: true, venue: v });
  };

  const handleSave = async () => {
    if (!form.venue_name.trim()) { toast.error('Venue name is required.'); return; }
    setSaving(true);
    try {
      if (modal.venue) {
        await venuesAPI.update(modal.venue.venue_id, form);
        toast.success('Venue updated!');
      } else {
        await venuesAPI.create(form);
        toast.success('Venue added!');
      }
      setModal({ open: false, venue: null });
      fetchVenues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save venue.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this venue? This cannot be undone.')) return;
    try {
      await venuesAPI.delete(id);
      toast.success('Venue deleted.');
      fetchVenues();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete — venue may be in use by an event.');
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Venue Management</h2>
          <p className="text-slate-500 text-sm mt-0.5">{venues.length} venue{venues.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <MdAdd className="text-lg" /> Add Venue
        </button>
      </div>

      {/* Venue Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : venues.length === 0 ? (
        <div className="glass-card p-12 text-center border border-slate-700">
          <MdLocationOn className="text-5xl text-slate-600 mx-auto mb-4" />
          <h3 className="text-slate-300 font-semibold text-lg mb-2">No Venues Yet</h3>
          <p className="text-slate-500 text-sm mb-4">Add your first venue to get started.</p>
          <button onClick={openCreate} className="btn-primary mx-auto"><MdAdd /> Add Venue</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {venues.map((v) => (
            <div key={v.venue_id} className="glass-card p-5 border border-slate-700 animate-fade-in hover:border-slate-600 transition-all">
              <div className="flex justify-between items-start mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-100 truncate">{v.venue_name}</h3>
                  <p className="text-slate-500 text-xs mt-0.5">ID: #{v.venue_id}</p>
                </div>
                <div className="flex gap-1 ml-2 flex-shrink-0">
                  <button
                    onClick={() => openEdit(v)}
                    className="p-1.5 text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"
                    title="Edit Venue"
                  >
                    <MdEdit className="text-base" />
                  </button>
                  <button
                    onClick={() => handleDelete(v.venue_id)}
                    className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                    title="Delete Venue"
                  >
                    <MdDelete className="text-base" />
                  </button>
                </div>
              </div>
              <p className="text-slate-400 text-sm flex items-center gap-1.5 mb-3">
                <MdLocationOn className="text-emerald-400 flex-shrink-0" />
                {v.location || 'No location specified'}
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1 text-sm text-slate-400">
                  <MdPeople className="text-purple-400" />
                  <span className="text-slate-200 font-medium">{v.capacity}</span> seats
                </span>
                {(v.has_projector === 1 || v.has_projector === true) && (
                  <span className="badge bg-teal-900/50 text-teal-400 border border-teal-700">
                    <MdCheckCircle className="mr-1 text-xs" /> Projector
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, venue: null })}
        title={modal.venue ? 'Edit Venue' : 'Add New Venue'}
      >
        <div className="space-y-4">
          <div>
            <label className="label">Venue Name *</label>
            <input
              value={form.venue_name}
              onChange={(e) => setForm((f) => ({ ...f, venue_name: e.target.value }))}
              className="input-field"
              placeholder="e.g. Main Auditorium"
            />
          </div>
          <div>
            <label className="label">Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className="input-field"
              placeholder="e.g. Block A, Ground Floor"
            />
          </div>
          <div>
            <label className="label">Capacity (seats)</label>
            <input
              type="number"
              min="1"
              value={form.capacity}
              onChange={(e) => setForm((f) => ({ ...f, capacity: parseInt(e.target.value) || 1 }))}
              className="input-field"
            />
          </div>
          <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
            <input
              type="checkbox"
              id="projector"
              checked={form.has_projector}
              onChange={(e) => setForm((f) => ({ ...f, has_projector: e.target.checked }))}
              className="w-4 h-4 accent-teal-500"
            />
            <label htmlFor="projector" className="text-sm text-slate-300 cursor-pointer select-none">
              Has Projector / AV Equipment
            </label>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => setModal({ open: false, venue: null })} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : (modal.venue ? <MdEdit /> : <MdAdd />)}
              {saving ? 'Saving...' : modal.venue ? 'Update Venue' : 'Add Venue'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
