'use client';
import { useEffect, useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { MdAdd, MdEdit, MdDelete, MdSearch } from 'react-icons/md';
import Modal from '@/components/Modal';
import { StatusBadge, EventTypeBadge } from '@/components/Badges';
import { eventsAPI, venuesAPI, organizersAPI } from '@/lib/api';
import { format } from 'date-fns';

const emptyForm = {
  event_name: '', event_date: '', event_type: 'Technical', capacity: 100,
  description: '', registration_fee: 0, event_status: 'Upcoming', venue_id: '', organizer_id: ''
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [venues, setVenues] = useState([]);
  const [organizers, setOrganizers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, event: null });
  const [form, setForm] = useState(emptyForm);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, vRes, oRes] = await Promise.all([
        eventsAPI.getAll({ search, type: filterType, status: filterStatus, page, limit: 10 }),
        venuesAPI.getAll(),
        organizersAPI.getAll()
      ]);
      setEvents(evRes.data.data);
      setTotal(evRes.data.total);
      setVenues(vRes.data.data);
      setOrganizers(oRes.data.data);
    } catch { toast.error('Failed to load events.'); }
    finally { setLoading(false); }
  }, [search, filterType, filterStatus, page]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openCreate = () => { setForm(emptyForm); setModal({ open: true, event: null }); };
  const openEdit = (ev) => {
    setForm({
      event_name: ev.event_name, event_date: ev.event_date?.slice(0, 16),
      event_type: ev.event_type, capacity: ev.capacity, description: ev.description || '',
      registration_fee: ev.registration_fee, event_status: ev.event_status,
      venue_id: ev.venue_id || '', organizer_id: ev.organizer_id || ''
    });
    setModal({ open: true, event: ev });
  };

  const handleSave = async () => {
    try {
      if (modal.event) {
        await eventsAPI.update(modal.event.event_id, form);
        toast.success('Event updated!');
      } else {
        await eventsAPI.create(form);
        toast.success('Event created!');
      }
      setModal({ open: false, event: null });
      fetchAll();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to save.'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    try { await eventsAPI.delete(id); toast.success('Event deleted.'); fetchAll(); }
    catch { toast.error('Cannot delete event with existing registrations.'); }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div><h2 className="text-xl font-bold text-slate-100">Events</h2><p className="text-slate-500 text-sm">{total} total events</p></div>
        <div className="flex gap-3 flex-wrap">
          <div className="relative">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search events..." className="input-field pl-9 w-48" />
          </div>
          <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }} className="input-field w-36">
            <option value="">All Types</option>
            {['Technical','Cultural','Sports','Workshop','Seminar','Other'].map(t => <option key={t}>{t}</option>)}
          </select>
          <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} className="input-field w-36">
            <option value="">All Status</option>
            {['Upcoming','Ongoing','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
          </select>
          <button onClick={openCreate} className="btn-primary"><MdAdd />New Event</button>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead><tr><th>Event</th><th>Type</th><th>Date</th><th>Venue</th><th>Capacity</th><th>Fee</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={8} className="text-center py-10 text-slate-500">Loading...</td></tr>
            : events.map(ev => (
              <tr key={ev.event_id}>
                <td>
                  <p className="font-medium text-slate-200">{ev.event_name}</p>
                  <p className="text-xs text-slate-500">{ev.organizer_name || 'Unassigned'}</p>
                </td>
                <td><EventTypeBadge type={ev.event_type} /></td>
                <td className="text-xs">{ev.event_date ? format(new Date(ev.event_date), 'dd MMM yyyy') : '—'}</td>
                <td className="text-xs">{ev.venue_name || '—'}</td>
                <td><span className="text-slate-400">{ev.registered_count}</span>/<span className="text-slate-300">{ev.capacity}</span></td>
                <td>₹{ev.registration_fee}</td>
                <td><StatusBadge status={ev.event_status} /></td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(ev)} className="p-1.5 text-blue-400 hover:bg-blue-900/30 rounded-lg"><MdEdit /></button>
                    <button onClick={() => handleDelete(ev.event_id)} className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg"><MdDelete /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, event: null })} title={modal.event ? 'Edit Event' : 'Create New Event'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Event Name *</label>
            <input value={form.event_name} onChange={e => setForm(f => ({ ...f, event_name: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Event Date *</label>
            <input type="datetime-local" value={form.event_date} onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Event Type</label>
            <select value={form.event_type} onChange={e => setForm(f => ({ ...f, event_type: e.target.value }))} className="input-field">
              {['Technical','Cultural','Sports','Workshop','Seminar','Other'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Capacity</label>
            <input type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: parseInt(e.target.value) }))} className="input-field" />
          </div>
          <div>
            <label className="label">Registration Fee (₹)</label>
            <input type="number" step="0.01" value={form.registration_fee} onChange={e => setForm(f => ({ ...f, registration_fee: parseFloat(e.target.value) }))} className="input-field" />
          </div>
          <div>
            <label className="label">Venue</label>
            <select value={form.venue_id} onChange={e => setForm(f => ({ ...f, venue_id: e.target.value }))} className="input-field">
              <option value="">Select Venue</option>
              {venues.map(v => <option key={v.venue_id} value={v.venue_id}>{v.venue_name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Organizer</label>
            <select value={form.organizer_id} onChange={e => setForm(f => ({ ...f, organizer_id: e.target.value }))} className="input-field">
              <option value="">Select Organizer</option>
              {organizers.map(o => <option key={o.organizer_id} value={o.organizer_id}>{o.organizer_name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select value={form.event_status} onChange={e => setForm(f => ({ ...f, event_status: e.target.value }))} className="input-field">
              {['Upcoming','Ongoing','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="input-field resize-none" />
          </div>
          <div className="col-span-2 flex gap-3 justify-end">
            <button onClick={() => setModal({ open: false, event: null })} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">{modal.event ? 'Update Event' : 'Create Event'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
