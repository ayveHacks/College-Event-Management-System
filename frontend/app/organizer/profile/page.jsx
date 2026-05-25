'use client';
import { useEffect, useState, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { organizersAPI, feedbackAPI } from '@/lib/api';
import {
  MdPerson, MdEdit, MdSave, MdClose, MdEmail, MdPhone,
  MdBusiness, MdUpload, MdEvent, MdCalendarToday,
  MdVerified, MdPeopleAlt, MdFeedback, MdStar
} from 'react-icons/md';

const statusColors = {
  Upcoming: 'bg-blue-900/50 text-blue-400 border-blue-700',
  Ongoing: 'bg-purple-900/50 text-purple-400 border-purple-700',
  Completed: 'bg-slate-700 text-slate-300 border-slate-600',
  Cancelled: 'bg-red-900/50 text-red-400 border-red-700',
};

function StarDisplay({ value }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(s => (
        <span key={s} className={`text-base ${s <= value ? 'text-yellow-400' : 'text-slate-600'}`}>★</span>
      ))}
    </span>
  );
}

export default function OrganizerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileRef = useRef();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, feedbackRes] = await Promise.all([
        organizersAPI.getMyProfile(),
        feedbackAPI.getOrganizer().catch(() => ({ data: { data: [] } })),
      ]);
      setProfile(profileRes.data.data);
      setPhotoPreview(profileRes.data.data.profile_photo || null);
      setFeedback(feedbackRes.data.data || []);
      setForm({
        organizer_name: profileRes.data.data.organizer_name || '',
        contact: profileRes.data.data.contact || '',
        department_association: profileRes.data.data.department_association || '',
      });
    } catch (e) {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Photo must be under 5MB.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await organizersAPI.updateMyProfile({ ...form, profile_photo: photoPreview });
      toast.success('Profile updated successfully!');
      setEditing(false);
      fetchData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setPhotoPreview(profile?.profile_photo || null);
    setForm({
      organizer_name: profile?.organizer_name || '',
      contact: profile?.contact || '',
      department_association: profile?.department_association || '',
    });
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const events = profile?.events || [];
  const avgRating = feedback.length > 0
    ? (feedback.reduce((s, f) => s + (f.rating || 0), 0) / feedback.length).toFixed(1)
    : null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' } }} />

      {/* Profile Header Card */}
      <div className="glass-card border border-slate-700 overflow-hidden animate-fade-in">
        {/* Gradient Banner */}
        <div className="h-28 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, white 1px, transparent 1px) 0 0 / 30px 30px' }} />
        </div>

        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl border-4 border-slate-900 overflow-hidden bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center shadow-xl">
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-4xl font-bold">{profile?.organizer_name?.charAt(0)}</span>
                )}
              </div>
              {editing && (
                <button
                  onClick={() => fileRef.current.click()}
                  className="absolute -bottom-2 -right-2 w-8 h-8 bg-orange-600 hover:bg-orange-700 rounded-full flex items-center justify-center text-white shadow-lg transition-colors"
                  title="Upload Photo"
                >
                  <MdUpload className="text-sm" />
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>

            <div className="flex gap-2">
              {editing ? (
                <>
                  <button onClick={handleCancel} className="btn-secondary">
                    <MdClose /> Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 border-0">
                    {saving ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <MdSave />}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="btn-primary">
                  <MdEdit /> Edit Profile
                </button>
              )}
            </div>
          </div>

          {editing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input value={form.organizer_name} onChange={e => setForm(f => ({ ...f, organizer_name: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">Contact Number</label>
                <input value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} className="input-field" placeholder="+91 xxxxxxxxxx" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Department / Association</label>
                <input value={form.department_association} onChange={e => setForm(f => ({ ...f, department_association: e.target.value }))} className="input-field" />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold text-slate-100">{profile?.organizer_name}</h2>
                <MdVerified className="text-orange-400 text-xl" title="Verified Organizer" />
              </div>
              <p className="text-slate-400 text-sm mb-4">{profile?.role} • {profile?.department_association}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5 text-sm text-slate-400">
                  <MdEmail className="text-orange-400 text-lg flex-shrink-0" />
                  <span className="truncate">{profile?.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-slate-400">
                  <MdPhone className="text-red-400 text-lg flex-shrink-0" />
                  <span>{profile?.contact || 'Not provided'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-in">
        {[
          { label: 'Events Managed', value: events.length, icon: MdEvent, color: 'from-orange-600 to-red-600' },
          { label: 'Completed Events', value: events.filter(e => e.event_status === 'Completed').length, icon: MdPeopleAlt, color: 'from-emerald-600 to-teal-600' },
          { label: 'Total Feedback', value: feedback.length, icon: MdFeedback, color: 'from-purple-600 to-pink-600' },
          { label: 'Avg. Rating', value: avgRating || '—', icon: MdStar, color: 'from-amber-500 to-orange-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4 border border-slate-700">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
              <Icon className="text-white text-lg" />
            </div>
            <p className="text-2xl font-bold text-slate-100">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Events I Manage */}
      {events.length > 0 && (
        <div className="glass-card border border-slate-700 p-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
              <MdEvent className="text-white text-lg" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100">My Events</h3>
              <p className="text-xs text-slate-500">{events.length} event{events.length !== 1 ? 's' : ''} managed</p>
            </div>
          </div>
          <div className="space-y-2">
            {events.map(ev => (
              <div key={ev.event_id} className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-200 truncate">{ev.event_name}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MdCalendarToday className="text-xs" />
                    {new Date(ev.event_date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                  </p>
                </div>
                <span className={`badge border text-xs ${statusColors[ev.event_status] || statusColors.Upcoming}`}>{ev.event_status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Received */}
      {feedback.length > 0 && (
        <div className="glass-card border border-slate-700 p-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <MdFeedback className="text-white text-lg" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100">Event Feedback</h3>
              <p className="text-xs text-slate-500">{feedback.length} review{feedback.length !== 1 ? 's' : ''} • Avg rating: {avgRating} ★</p>
            </div>
          </div>
          <div className="space-y-3">
            {feedback.map((fb, i) => (
              <div key={i} className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <div className="flex items-start justify-between mb-1.5">
                  <div>
                    <span className="text-sm font-medium text-slate-300">{fb.student_name}</span>
                    <span className="text-xs text-slate-500 ml-2">on {fb.event_name}</span>
                  </div>
                  <StarDisplay value={fb.rating} />
                </div>
                {fb.comments && <p className="text-sm text-slate-400 italic">"{fb.comments}"</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
